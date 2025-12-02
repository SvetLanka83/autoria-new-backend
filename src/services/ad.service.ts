import { adRepository } from '../repositories/ad.repository';
import { adViewRepository } from '../repositories/ad-view.repository';
import { ApiError } from '../errors/api-error';
import { Currency } from '../enums/currency.enum';
import { AdStatus } from '../enums/ad-status.enum';
import { AccountType } from '../enums/account-type.enum';
import { exchangeRateService } from './exchange-rate.service';

// DTO for creating a new ad from request body.
interface CreateAdDto {
  title: string;
  description: string;
  brandId: string;
  modelId: string;
  locationRegion: string;
  locationCity: string;
  priceValue: number;
  priceCurrency: Currency;
}

class AdService {
  /**
   * Create a new ad for a seller.
   * - BASIC seller can have only one ACTIVE ad (according to requirements).
   * - We perform a simple profanity check.
   * - We calculate price in all currencies based on exchange rates (PrivatBank mock).
   */
  async createAdForSeller(params: {
    sellerId: string;
    accountType: AccountType;
    dto: CreateAdDto;
  }) {
    const { sellerId, accountType, dto } = params;

    // 1) BASIC account: only one ACTIVE ad is allowed
    if (accountType === AccountType.BASIC) {
      const activeCount = await adRepository.countActiveAdsBySeller(sellerId);

      if (activeCount >= 1) {
        throw ApiError.badRequest(
          'Basic account can have only one active ad. Upgrade to PREMIUM to create more ads.',
        );
      }
    }

    // 2) Simple profanity check for title + description
    const textToCheck = `${dto.title} ${dto.description}`.toLowerCase();
    const containsBadWords = this.containsBadWords(textToCheck);

    const status = containsBadWords
      ? AdStatus.REQUIRES_REVIEW
      : AdStatus.ACTIVE;

    const profanityCheckAttempts = containsBadWords ? 1 : 0;

    // 3) Get exchange rates (mocked PrivatBank service)
    const exchange = await exchangeRateService.getRates();
    const rates = exchange.rates;

    // 4) Calculate price in all three currencies based on the currency provided by the seller
    const priceUSD = exchangeRateService.convert(
      dto.priceValue,
      dto.priceCurrency,
      Currency.USD,
      rates,
    );

    const priceEUR = exchangeRateService.convert(
      dto.priceValue,
      dto.priceCurrency,
      Currency.EUR,
      rates,
    );

    const priceUAH = exchangeRateService.convert(
      dto.priceValue,
      dto.priceCurrency,
      Currency.UAH,
      rates,
    );

    // 5) Create the ad in the database
    const ad = await adRepository.createAd({
      // basic information
      title: dto.title,
      description: dto.description,

      // relations
      seller: sellerId as any,
      brand: dto.brandId as any,
      model: dto.modelId as any,

      // location
      locationRegion: dto.locationRegion,
      locationCity: dto.locationCity,

      // price entered by the seller (what user sees in UI)
      priceValue: dto.priceValue,
      priceCurrency: dto.priceCurrency,

      // snapshot of original price (what user actually entered)
      priceOriginalValue: dto.priceValue,
      priceOriginalCurrency: dto.priceCurrency,

      // price in all three currencies, calculated using exchange rates
      priceUSD,
      priceEUR,
      priceUAH,

      // metadata about exchange rate
      exchangeRateSource: exchange.source, // e.g. 'MOCK_PRIVATBANK'
      exchangeRateDate: exchange.date,

      // moderation & statistics
      status,
      profanityCheckAttempts,
      maxProfanityAttempts: 3,
      totalViews: 0,
    });

    // 6) Return a simplified DTO for API response
    return {
      id: ad._id.toString(),
      title: ad.title,
      description: ad.description,
      sellerId: ad.seller.toString(),
      brandId: ad.brand.toString(),
      modelId: ad.model.toString(),
      locationRegion: ad.locationRegion,
      locationCity: ad.locationCity,
      // main price
      priceValue: ad.priceValue,
      priceCurrency: ad.priceCurrency,
      // extra price info (useful to show in UI or debug for KR)
      priceOriginalValue: ad.priceOriginalValue,
      priceOriginalCurrency: ad.priceOriginalCurrency,
      priceUSD: ad.priceUSD,
      priceEUR: ad.priceEUR,
      priceUAH: ad.priceUAH,
      exchangeRateSource: ad.exchangeRateSource,
      exchangeRateDate: ad.exchangeRateDate,
      status: ad.status,
    };
  }

  /**
   * Get all ads created by the given seller.
   * Used for "My ads" page.
   */
  async getMyAds(sellerId: string) {
    const ads = await adRepository.getAdsBySeller(sellerId);

    return ads.map((ad) => ({
      id: ad._id.toString(),
      title: ad.title,
      description: ad.description,
      status: ad.status,
      priceValue: ad.priceValue,
      priceCurrency: ad.priceCurrency,
      locationRegion: ad.locationRegion,
      locationCity: ad.locationCity,
      createdAt: ad.createdAt,
    }));
  }

  /**
   * Very simple profanity check (demo only).
   * In a real system we would use a more advanced approach or external service.
   */
  private containsBadWords(text: string): boolean {
    const badWords = ['badword1', 'badword2', 'мат', 'сука', 'блядь'];

    return badWords.some((word) => text.includes(word));
  }

  /**
   * Update only title/description of an ad created by the seller.
   * - We apply profanity check.
   * - We limit the number of bad attempts (max 3).
   * - After 3 bad attempts the ad becomes INACTIVE and should be checked by a manager.
   */
  async updateAdTextForSeller(params: {
    adId: string;
    sellerId: string;
    newTitle?: string;
    newDescription?: string;
  }) {
    const { adId, sellerId, newTitle, newDescription } = params;

    // 1) Find ad
    const ad = await adRepository.findById(adId);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    // 2) Check ownership
    if (ad.seller.toString() !== sellerId) {
      throw ApiError.forbidden('You can edit only your own ads');
    }

    // 3) Check if max attempts already reached and ad is inactive
    if (
      ad.profanityCheckAttempts >= ad.maxProfanityAttempts &&
      ad.status === AdStatus.INACTIVE
    ) {
      throw ApiError.badRequest(
        'You have reached the maximum number of edit attempts for this ad',
      );
    }

    const updatedTitle = newTitle ?? ad.title;
    const updatedDescription = newDescription ?? ad.description;

    // 4) Profanity check for updated text
    const textToCheck = `${updatedTitle} ${updatedDescription}`.toLowerCase();
    const containsBadWords = this.containsBadWords(textToCheck);

    let newStatus = ad.status;
    let newAttempts = ad.profanityCheckAttempts;

    if (containsBadWords) {
      // Only bad attempts are counted
      newAttempts += 1;

      if (newAttempts >= ad.maxProfanityAttempts) {
        // After the 3rd bad attempt we make the ad INACTIVE
        newStatus = AdStatus.INACTIVE;

        // TODO: send email to manager about problematic ad
        // For KR we keep this as a comment and describe it in documentation.
      } else {
        // Still under limit → requires review by manager
        newStatus = AdStatus.REQUIRES_REVIEW;
      }
    } else {
      // If text is clean → ad becomes active
      newStatus = AdStatus.ACTIVE;
    }

    const updated = await adRepository.updateAd(adId, {
      title: updatedTitle,
      description: updatedDescription,
      status: newStatus,
      profanityCheckAttempts: newAttempts,
    });

    if (!updated) {
      throw ApiError.notFound('Ad not found after update');
    }

    return {
      id: updated._id.toString(),
      title: updated.title,
      description: updated.description,
      status: updated.status,
      profanityCheckAttempts: updated.profanityCheckAttempts,
      maxProfanityAttempts: updated.maxProfanityAttempts,
      priceValue: updated.priceValue,
      priceCurrency: updated.priceCurrency,
      locationRegion: updated.locationRegion,
      locationCity: updated.locationCity,
      createdAt: updated.createdAt,
    };
  }

  /**
   * Public view of ad:
   * - increments totalViews
   * - creates a view log (AdView) for later statistics
   * - returns public ad data
   */
  async viewAd(adId: string) {
    const ad = await adRepository.findById(adId);

    if (!ad || ad.status !== AdStatus.ACTIVE) {
      throw ApiError.notFound('Ad not found or not active');
    }

    // Increment total views.
    const updatedAd = await adRepository.incrementViews(adId);

    // Save view log for statistics.
    await adViewRepository.createView(adId);

    // Return public ad data.
    return {
      id: updatedAd._id.toString(),
      title: updatedAd.title,
      description: updatedAd.description,
      brandId: updatedAd.brand.toString(),
      modelId: updatedAd.model.toString(),
      locationRegion: updatedAd.locationRegion,
      locationCity: updatedAd.locationCity,
      priceValue: updatedAd.priceValue,
      priceCurrency: updatedAd.priceCurrency,
      status: updatedAd.status,
      totalViews: updatedAd.totalViews,
      createdAt: updatedAd.createdAt,
    };
  }

  /**
   * Get ad statistics for seller (only for PREMIUM account).
   * Returns:
   * - total views
   * - views today / last 7 days / last 30 days
   * - average price for similar ads in the same region
   * - average price for similar ads in the whole country
   */
  async getAdStatsForSeller(params: {
    adId: string;
    sellerId: string;
    accountType: AccountType;
  }) {
    const { adId, sellerId, accountType } = params;

    // Only PREMIUM sellers can see statistics
    if (accountType !== AccountType.PREMIUM) {
      throw ApiError.forbidden(
        'Premium account required to view ad statistics',
      );
    }

    const ad = await adRepository.findById(adId);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    // Only the ad owner can see stats
    if (ad.seller.toString() !== sellerId) {
      throw ApiError.forbidden('You can view statistics only for your ads');
    }

    const now = new Date();

    // Start of today
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    // 7 days ago
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // 30 days ago (approx)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Count views in different time ranges
    const viewsToday = await adViewRepository.countViewsInRange(
      adId,
      startOfToday,
      now,
    );

    const viewsLast7Days = await adViewRepository.countViewsInRange(
      adId,
      sevenDaysAgo,
      now,
    );

    const viewsLast30Days = await adViewRepository.countViewsInRange(
      adId,
      thirtyDaysAgo,
      now,
    );

    // Average prices for similar ads
    const regionAds = await adRepository.getActiveSimilarAdsInRegion(ad);
    const countryAds = await adRepository.getActiveSimilarAdsAllCountry(ad);

    const regionAvg = this.calculateAveragePrice(regionAds);
    const countryAvg = this.calculateAveragePrice(countryAds);

    return {
      adId: ad._id.toString(),
      title: ad.title,
      status: ad.status,

      totalViews: ad.totalViews,
      viewsToday,
      viewsLast7Days,
      viewsLast30Days,

      region: ad.locationRegion,
      regionAveragePrice: regionAvg,
      countryAveragePrice: countryAvg,
      currency: ad.priceCurrency,
    };
  }

  /**
   * Helper method to calculate average price from a list of ads.
   */
  private calculateAveragePrice(ads: any[]): number | null {
    if (!ads || ads.length === 0) {
      return null;
    }

    const sum = ads.reduce((acc, item) => acc + item.priceValue, 0);
    return sum / ads.length;
  }
}

export const adService = new AdService();
