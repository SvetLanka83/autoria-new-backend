import { AccountType } from '../enums/account-type.enum';
import { AdStatus } from '../enums/ad-status.enum';
import { ApiError } from '../errors/api-error';
import { adRepository } from '../repositories/ad.repository';
import { userRepository } from '../repositories/user.repository';

class ManagerService {
  public async getAllAds() {
    const ads = await adRepository.getAllAds();

    return {
      success: true,
      data: ads.map((ad) => ({
        id: ad._id.toString(),
        title: ad.title,
        description: ad.description,
        sellerId: ad.seller.toString(),
        brand: ad.brand,
        model: ad.model,
        locationRegion: ad.locationRegion,
        locationCity: ad.locationCity,
        priceValue: ad.priceValue,
        priceCurrency: ad.priceCurrency,
        status: ad.status,
        profanityCheckAttempts: ad.profanityCheckAttempts,
        createdAt: ad.createdAt,
      })),
    };
  }

  public async getPendingAds() {
    const ads = await adRepository.getPendingForManager();

    return {
      success: true,
      data: ads.map((ad) => ({
        id: ad._id.toString(),
        title: ad.title,
        description: ad.description,
        status: ad.status,
        profanityCheckAttempts: ad.profanityCheckAttempts,
        sellerId: ad.seller.toString(),
        createdAt: ad.createdAt,
      })),
    };
  }

  public async updateAdStatus(id: string, status: AdStatus) {
    const ad = await adRepository.findById(id);

    if (!ad) {
      throw ApiError.notFound('Ad not found');
    }

    // Check BASIC account limits before changing an inactive ad.
    if (
      ad.status === AdStatus.INACTIVE &&
      (status === AdStatus.ACTIVE || status === AdStatus.REQUIRES_REVIEW)
    ) {
      const seller = await userRepository.findById(ad.seller.toString());

      if (!seller) {
        throw ApiError.notFound('Seller not found');
      }

      if (seller.accountType === AccountType.BASIC) {
        const adsCount = await adRepository.countAdsBySeller(
          seller._id.toString(),
        );

        if (adsCount >= 1) {
          throw ApiError.forbidden('Basic account can have only one ad');
        }
      }
    }

    const updated = await adRepository.updateAd(id, {
      status,

      // Reset failed correction attempts after manual approval.
      ...(status === AdStatus.ACTIVE ? { profanityCheckAttempts: 0 } : {}),
    });

    if (!updated) {
      throw ApiError.notFound('Ad not found');
    }

    return {
      success: true,
      data: {
        id: updated._id.toString(),
        status: updated.status,
      },
    };
  }

  public async deleteAd(id: string) {
    const deleted = await adRepository.deleteAd(id);

    if (!deleted) {
      throw ApiError.notFound('Ad not found');
    }

    return {
      success: true,
      message: 'Ad successfully deleted',
    };
  }
}

export const managerService = new ManagerService();
