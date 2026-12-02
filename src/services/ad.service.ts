import { Types } from 'mongoose';

import { AccountType } from '../enums/account-type.enum';
import { AdStatus } from '../enums/ad-status.enum';
import { Currency } from '../enums/currency.enum';
import { ApiError } from '../errors/api-error';
import type { CreateAdDto, AdPrice } from '../interfaces/ad.interface';
import { adRepository } from '../repositories/ad.repository';
import { adViewRepository } from '../repositories/ad-view.repository';
import { brandRepository } from '../repositories/brand.repository';
import { exchangeRateService } from './exchange-rate.service';
import { emailService } from './email.service';

const MAX_PROFANITY_ATTEMPTS = 3;

class AdService {
  // Keep the original price and convert it using current exchange rates.
  private formatPrice(
    ad: AdPrice,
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

    // BASIC sellers can have only one ad, regardless of its status.
    if (accountType === AccountType.BASIC) {
      const adsCount = await adRepository.countAdsBySeller(sellerId);

      if (adsCount >= 1) {
        throw ApiError.badRequest('Basic account can have only one ad');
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
      priceValue: dto.priceValue,
      priceCurrency: dto.priceCurrency,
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

  public async getAllAds() {
    const ads = await adRepository.getActiveAds();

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
        sellerId: ad.seller.toString(),
        brand: ad.brand,
        model: ad.model,
        locationRegion: ad.locationRegion,
        locationCity: ad.locationCity,
        ...this.formatPrice(ad, exchange),
        status: ad.status,
        createdAt: ad.createdAt,
      })),
    };
  }

  public async updateAdTextForSeller(params: {
    adId: string;
    sellerId: string;
    newTitle?: string;
    newDescription?: string;
    newContactPhone?: string;
  }) {
    const { adId, sellerId, newTitle, newDescription, newContactPhone } =
      params;

    if (!Types.ObjectId.isValid(adId)) {
      throw ApiError.badRequest('Invalid ad ID');
    }

    const ad = await adRepository.findById(adId);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    if (ad.seller.toString() !== sellerId) {
      throw ApiError.forbidden('You can edit only your own ads');
    }

    if (ad.status === AdStatus.INACTIVE) {
      throw ApiError.badRequest('Inactive ads cannot be edited');
    }

    const title = newTitle ?? ad.title;
    const description = newDescription ?? ad.description;

    const isTextUpdate = newTitle !== undefined || newDescription !== undefined;

    let attempts = ad.profanityCheckAttempts;
    let status = ad.status;

    // Changing only the phone number does not trigger a profanity check.
    if (isTextUpdate) {
      const hasBadWords = this.containsBadWords(`${title} ${description}`);

      attempts = hasBadWords ? ad.profanityCheckAttempts + 1 : 0;

      // Deactivate the ad after three failed correction attempts.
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
      ...(newContactPhone !== undefined
        ? { contactPhone: newContactPhone }
        : {}),
    });

    if (!updated) {
      throw ApiError.notFound('Ad not found');
    }

    // Notify the manager without failing the saved update if email delivery fails.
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
        status: updated.status,
        profanityCheckAttempts: updated.profanityCheckAttempts,
        ...this.formatPrice(updated, exchange),
        locationRegion: updated.locationRegion,
        locationCity: updated.locationCity,
        createdAt: updated.createdAt,
      },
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

    // Store individual views for daily, weekly and monthly statistics.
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

  public async getAdStatsForSeller(params: { adId: string; sellerId: string }) {
    const { adId, sellerId } = params;

    if (!Types.ObjectId.isValid(adId)) {
      throw ApiError.badRequest('Invalid ad ID');
    }

    const ad = await adRepository.findById(adId);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    if (ad.seller.toString() !== sellerId) {
      throw ApiError.forbidden('You can view statistics only for your ads');
    }

    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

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
