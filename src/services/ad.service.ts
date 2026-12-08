import { Types } from 'mongoose';
import type { AdDocument } from '../repositories/ad.repository';
import { AccountType } from '../enums/account-type.enum';
import { AdStatus } from '../enums/ad-status.enum';
import { Currency } from '../enums/currency.enum';
import { ApiError } from '../errors/api-error';
import type {
  CreateAdDto,
  UpdateAdDto,
  AdPrice,
  AdQueryDto,
} from '../interfaces/ad.interface';
import { adRepository } from '../repositories/ad.repository';
import { adViewRepository } from '../repositories/ad-view.repository';
import { brandRepository } from '../repositories/brand.repository';
import { exchangeRateService } from './exchange-rate.service';
import { emailService } from './email.service';

const MAX_PROFANITY_ATTEMPTS = 3;

class AdService {
  private formatModeration(status: AdStatus, attempts: number) {
    const remainingAttempts = Math.max(0, MAX_PROFANITY_ATTEMPTS - attempts);

    let message: string | null = null;

    if (status === AdStatus.REQUIRES_REVIEW) {
      message = 'Profanity detected. Please correct the title or description.';
    }

    if (status === AdStatus.INACTIVE && attempts >= MAX_PROFANITY_ATTEMPTS) {
      message =
        'Maximum correction attempts reached. The ad is inactive and requires manager review.';
    }

    return {
      profanityCheckAttempts: attempts,
      remainingAttempts,
      moderationMessage: message,
    };
  }
  // Keep the original price and convert the current price
  // using current exchange rates.
  private formatPrice(
    ad: AdPrice & {
      originalPriceValue?: number;
      originalPriceCurrency?: Currency;
      originalExchangeRates?: Record<Currency, number>;
      originalExchangeRateDate?: string;
      originalExchangeRateSource?: string;
    },
    exchange: Awaited<ReturnType<typeof exchangeRateService.getRates>>,
  ) {
    const convert = (currency: Currency): number => {
      const value = exchangeRateService.convert(
        ad.priceValue,
        ad.priceCurrency,
        currency,
        exchange.rates,
      );

      return Math.round(value * 100) / 100;
    };

    return {
      priceValue: ad.priceValue,
      priceCurrency: ad.priceCurrency,

      originalPriceValue: ad.originalPriceValue ?? null,
      originalPriceCurrency: ad.originalPriceCurrency ?? null,
      originalExchangeRates: ad.originalExchangeRates ?? null,
      originalExchangeRateDate: ad.originalExchangeRateDate ?? null,
      originalExchangeRateSource: ad.originalExchangeRateSource ?? null,

      prices: {
        USD: convert(Currency.USD),
        EUR: convert(Currency.EUR),
        UAH: convert(Currency.UAH),
      },

      exchangeRates: exchange.rates,
      exchangeRateSource: exchange.source,
      exchangeRateDate: exchange.date,
    };
  }

  // Simple profanity filter for testing purposes.
  private containsBadWords(text: string): boolean {
    const badWords = [
      'badword1',
      'badword2',
      'сука',
      'блядь',
      'блять',
      'хуй',
      'пизда',
      'пиздец',
      'ебать',
      'їбати',
      'fuck',
      'shit',
      'bitch',
    ];

    const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u);

    return words.some((word) => badWords.includes(word));
  }

  public async createAdForSeller(params: {
    sellerId: string;
    accountType: AccountType;
    dto: CreateAdDto;
  }) {
    const { sellerId, accountType, dto } = params;

    // BASIC sellers can have only one active or pending ad.
    if (accountType === AccountType.BASIC) {
      const adsCount = await adRepository.countAdsBySeller(sellerId);

      if (adsCount >= 1) {
        throw ApiError.forbidden('Basic account can have only one ad');
      }
    }

    const brand = await brandRepository.findBrandById(dto.brandId);

    if (!brand) {
      throw ApiError.notFound('Brand not found');
    }

    const carModel = await brandRepository.findCarModelById(dto.modelId);

    if (!carModel) {
      throw ApiError.notFound('Car model not found');
    }

    if (carModel.brand.toString() !== dto.brandId) {
      throw ApiError.badRequest(
        'Selected car model does not belong to this brand',
      );
    }

    const hasBadWords = this.containsBadWords(
      `${dto.title} ${dto.description}`,
    );

    const exchange = await exchangeRateService.getRates();

    const ad = await adRepository.createAd({
      title: dto.title,
      description: dto.description,
      contactPhone: dto.contactPhone,
      seller: new Types.ObjectId(sellerId),
      brand: new Types.ObjectId(dto.brandId),
      model: new Types.ObjectId(dto.modelId),
      locationRegion: dto.locationRegion,
      locationCity: dto.locationCity,

      // Current price.
      priceValue: dto.priceValue,
      priceCurrency: dto.priceCurrency,

      // Original price and exchange rates.
      originalPriceValue: dto.priceValue,
      originalPriceCurrency: dto.priceCurrency,
      originalExchangeRates: exchange.rates,
      originalExchangeRateDate: exchange.date,
      originalExchangeRateSource: exchange.source,

      status: hasBadWords ? AdStatus.REQUIRES_REVIEW : AdStatus.ACTIVE,

      profanityCheckAttempts: 0,
      totalViews: 0,
    });

    return {
      success: true,
      data: {
        id: ad._id.toString(),
        title: ad.title,
        description: ad.description,
        contactPhone: ad.contactPhone ?? null,
        sellerId: ad.seller.toString(),
        brandId: ad.brand.toString(),
        modelId: ad.model.toString(),
        locationRegion: ad.locationRegion,
        locationCity: ad.locationCity,
        ...this.formatPrice(ad, exchange),
        status: ad.status,
        ...this.formatModeration(ad.status, ad.profanityCheckAttempts),
      },
    };
  }

  public async getMyAds(sellerId: string) {
    const ads = await adRepository.getAdsBySeller(sellerId);

    if (ads.length === 0) {
      return {
        success: true,
        data: [],
      };
    }

    const exchange = await exchangeRateService.getRates();

    return {
      success: true,
      data: ads.map((ad) => ({
        id: ad._id.toString(),
        title: ad.title,
        description: ad.description,
        contactPhone: ad.contactPhone ?? null,
        status: ad.status,
        ...this.formatPrice(ad, exchange),
        locationRegion: ad.locationRegion,
        locationCity: ad.locationCity,
        createdAt: ad.createdAt,
      })),
    };
  }

  public async getAllAds(query: AdQueryDto) {
    const exchange = await exchangeRateService.getRates();

    const result = await adRepository.getActiveAds(query, exchange.rates);

    return {
      success: true,
      data: result.ads.map((ad) => ({
        id: ad._id.toString(),
        title: ad.title,
        description: ad.description,
        contactPhone: ad.contactPhone ?? null,
        sellerId: ad.seller.toString(),
        brand: ad.brand,
        model: ad.model,
        locationRegion: ad.locationRegion,
        locationCity: ad.locationCity,
        ...this.formatPrice(ad, exchange),
        status: ad.status,
        createdAt: ad.createdAt,
      })),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  public async updateAdForSeller(params: {
    ad: AdDocument;
    sellerId: string;
    dto: UpdateAdDto;
  }) {
    const { ad, sellerId, dto } = params;

    const adId = ad._id.toString();

    if (ad.status === AdStatus.INACTIVE) {
      throw ApiError.badRequest('Inactive ads cannot be edited');
    }

    // Validate brand and model.
    const brandId = dto.brandId ?? ad.brand.toString();
    const modelId = dto.modelId ?? ad.model.toString();

    if (dto.brandId !== undefined || dto.modelId !== undefined) {
      const brand = await brandRepository.findBrandById(brandId);

      if (!brand) {
        throw ApiError.notFound('Brand not found');
      }

      const carModel = await brandRepository.findCarModelById(modelId);

      if (!carModel) {
        throw ApiError.notFound('Car model not found');
      }

      if (
        carModel.brand.toString() !== new Types.ObjectId(brandId).toString()
      ) {
        throw ApiError.badRequest(
          'Selected car model does not belong to this brand',
        );
      }
    }

    const title = dto.title ?? ad.title;
    const description = dto.description ?? ad.description;

    const isTextUpdate =
      dto.title !== undefined || dto.description !== undefined;

    let attempts = ad.profanityCheckAttempts;
    let status = ad.status;

    // Check profanity only when title or description changes.
    if (isTextUpdate) {
      const hasBadWords = this.containsBadWords(`${title} ${description}`);

      attempts = hasBadWords ? ad.profanityCheckAttempts + 1 : 0;

      if (hasBadWords) {
        status =
          attempts >= MAX_PROFANITY_ATTEMPTS
            ? AdStatus.INACTIVE
            : AdStatus.REQUIRES_REVIEW;
      } else {
        status = AdStatus.ACTIVE;
      }
    }

    const exchange = await exchangeRateService.getRates();

    const updated = await adRepository.updateAd(adId, {
      ...(isTextUpdate
        ? {
            title,
            description,
            status,
            profanityCheckAttempts: attempts,
          }
        : {}),

      ...(dto.contactPhone !== undefined
        ? { contactPhone: dto.contactPhone }
        : {}),

      ...(dto.brandId !== undefined
        ? { brand: new Types.ObjectId(dto.brandId) }
        : {}),

      ...(dto.modelId !== undefined
        ? { model: new Types.ObjectId(dto.modelId) }
        : {}),

      ...(dto.locationRegion !== undefined
        ? { locationRegion: dto.locationRegion }
        : {}),

      ...(dto.locationCity !== undefined
        ? { locationCity: dto.locationCity }
        : {}),

      ...(dto.priceValue !== undefined ? { priceValue: dto.priceValue } : {}),

      ...(dto.priceCurrency !== undefined
        ? { priceCurrency: dto.priceCurrency }
        : {}),
    });

    if (!updated) {
      throw ApiError.notFound('Ad not found');
    }

    // Notify the manager after three failed correction attempts.
    if (
      isTextUpdate &&
      updated.status === AdStatus.INACTIVE &&
      updated.profanityCheckAttempts >= MAX_PROFANITY_ATTEMPTS
    ) {
      try {
        await emailService.sendAdModerationEmail(
          updated._id.toString(),
          updated.title,
          sellerId,
        );
      } catch (error) {
        console.error('Failed to send moderation email:', error);
      }
    }

    return {
      success: true,
      data: {
        id: updated._id.toString(),
        title: updated.title,
        description: updated.description,
        contactPhone: updated.contactPhone ?? null,
        brandId: updated.brand.toString(),
        modelId: updated.model.toString(),
        locationRegion: updated.locationRegion,
        locationCity: updated.locationCity,
        status: updated.status,
        ...this.formatModeration(
          updated.status,
          updated.profanityCheckAttempts,
        ),
        ...this.formatPrice(updated, exchange),
        createdAt: updated.createdAt,
      },
    };
  }

  public async deleteAdForSeller(ad: AdDocument) {
    const deletedAd = await adRepository.deleteAd(ad._id.toString());

    if (!deletedAd) {
      throw ApiError.notFound('Ad not found');
    }

    return {
      success: true,
      message: 'Ad successfully deleted',
    };
  }

  public async viewAd(adId: string) {
    if (!Types.ObjectId.isValid(adId)) {
      throw ApiError.badRequest('Invalid ad ID');
    }

    const ad = await adRepository.findPublicAdById(adId);

    if (!ad) {
      throw ApiError.notFound('Ad not found or not active');
    }

    const exchange = await exchangeRateService.getRates();

    const updatedAd = await adRepository.incrementViews(adId);

    if (!updatedAd) {
      throw ApiError.notFound('Ad not found');
    }

    // Increment the daily view counter.
    await adViewRepository.createView(adId);

    return {
      success: true,
      data: {
        id: updatedAd._id.toString(),
        title: updatedAd.title,
        description: updatedAd.description,
        contactPhone: updatedAd.contactPhone ?? null,
        brandId: updatedAd.brand.toString(),
        modelId: updatedAd.model.toString(),
        locationRegion: updatedAd.locationRegion,
        locationCity: updatedAd.locationCity,
        ...this.formatPrice(updatedAd, exchange),
        status: updatedAd.status,
        createdAt: updatedAd.createdAt,
      },
    };
  }

  public async getAdStatsForSeller(params: { ad: AdDocument }) {
    const { ad } = params;

    const adId = ad._id.toString();

    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    const thirtyDaysAgo = new Date(startOfToday);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

    // Run independent statistics queries in parallel.
    const [viewsToday, viewsLast7Days, viewsLast30Days, regionAds, countryAds] =
      await Promise.all([
        adViewRepository.countViewsInRange(adId, startOfToday, now),
        adViewRepository.countViewsInRange(adId, sevenDaysAgo, now),
        adViewRepository.countViewsInRange(adId, thirtyDaysAgo, now),
        adRepository.getActiveSimilarAdsInRegion(ad),
        adRepository.getActiveSimilarAdsAllCountry(ad),
      ]);

    const exchange = await exchangeRateService.getRates();

    const regionAveragePrice = this.calculateAveragePrice(
      regionAds,
      ad.priceCurrency,
      exchange.rates,
    );

    const countryAveragePrice = this.calculateAveragePrice(
      countryAds,
      ad.priceCurrency,
      exchange.rates,
    );

    return {
      success: true,
      data: {
        adId: ad._id.toString(),
        title: ad.title,
        status: ad.status,
        totalViews: ad.totalViews,
        viewsToday,
        viewsLast7Days,
        viewsLast30Days,
        region: ad.locationRegion,
        regionAveragePrice,
        countryAveragePrice,
        currency: ad.priceCurrency,
      },
    };
  }

  private calculateAveragePrice(
    ads: AdPrice[],
    targetCurrency: Currency,
    rates: Awaited<ReturnType<typeof exchangeRateService.getRates>>['rates'],
  ): number | null {
    if (ads.length === 0) {
      return null;
    }

    // Convert all prices to the same currency before calculating the average.
    const total = ads.reduce((sum, ad) => {
      const convertedPrice = exchangeRateService.convert(
        ad.priceValue,
        ad.priceCurrency,
        targetCurrency,
        rates,
      );

      return sum + convertedPrice;
    }, 0);

    return Math.round((total / ads.length) * 100) / 100;
  }
}

export const adService = new AdService();
