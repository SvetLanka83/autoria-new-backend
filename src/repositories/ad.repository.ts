import { AdModel } from '../models/ad.model';
import { AdStatus } from '../enums/ad-status.enum';

class AdRepository {
  // Create new ad document in DB
  async createAd(data: any): Promise<any> {
    const ad = new AdModel(data);
    return ad.save();
  }

  // Get all ads for a given seller
  async getAdsBySeller(sellerId: string): Promise<any[]> {
    return AdModel.find({ seller: sellerId }).sort({ createdAt: -1 }).exec();
  }

  // Count active ads for seller (used for BASIC limit = 1)
  async countActiveAdsBySeller(sellerId: string): Promise<number> {
    return AdModel.countDocuments({
      seller: sellerId,
      status: AdStatus.ACTIVE,
    }).exec();
  }
  // Find ad by id
  async findById(adId: string): Promise<any | null> {
    return AdModel.findById(adId).exec();
  }

  // Update ad by id and return updated document
  async updateAd(adId: string, update: any): Promise<any | null> {
    return AdModel.findByIdAndUpdate(adId, update, {
      new: true, // return updated document
    }).exec();
  }
  // Atomically increment totalViews.
  async incrementViews(adId: string): Promise<any | null> {
    return AdModel.findByIdAndUpdate(
      adId,
      { $inc: { totalViews: 1 } },
      { new: true },
    ).exec();
  }

  // All ACTIVE ads with same brand & model in the same region.
  async getActiveSimilarAdsInRegion(ad: any): Promise<any[]> {
    return AdModel.find({
      brand: ad.brand,
      model: ad.model,
      status: AdStatus.ACTIVE,
      locationRegion: ad.locationRegion,
    }).exec();
  }

  // All ACTIVE ads with same brand & model in whole country (all regions).
  async getActiveSimilarAdsAllCountry(ad: any): Promise<any[]> {
    return AdModel.find({
      brand: ad.brand,
      model: ad.model,
      status: AdStatus.ACTIVE,
    }).exec();
  }
  /**
   * Returns all ads that require manager attention:
   * - Ads with status REQUIRES_REVIEW
   * - Ads marked INACTIVE due to reaching max profanity attempts (>= 3)
   */
  async getPendingForManager(): Promise<any[]> {
    return AdModel.find({
      $or: [
        { status: AdStatus.REQUIRES_REVIEW },
        {
          status: AdStatus.INACTIVE,
          profanityCheckAttempts: { $gte: 3 },
        },
      ],
    })
      .sort({ createdAt: -1 })
      .exec();
  }
}
export const adRepository = new AdRepository();
