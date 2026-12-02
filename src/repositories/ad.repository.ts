import { AdStatus } from '../enums/ad-status.enum';
import { AdModel } from '../models/ad.model';
import { UserModel } from '../models/user.model';

type AdDocument = InstanceType<typeof AdModel>;
type CreateAdData = ConstructorParameters<typeof AdModel>[0];

type UpdateAdData = Partial<
  Pick<
    AdDocument,
    | 'title'
    | 'description'
    | 'contactPhone'
    | 'status'
    | 'profanityCheckAttempts'
  >
>;

class AdRepository {
  async createAd(data: CreateAdData) {
    return AdModel.create(data);
  }

  async getActiveAds() {
    const ads = await AdModel.find({
      status: AdStatus.ACTIVE,
    })
      .populate('brand', 'name')
      .populate('model', 'name')
      .sort({ createdAt: -1 })
      .exec();

    // Check sellers in one query to hide ads from blocked accounts.
    const sellerIds = [...new Set(ads.map((ad) => ad.seller.toString()))];

    const availableSellers = await UserModel.find({
      _id: { $in: sellerIds },
      isBlocked: { $ne: true },
    })
      .select('_id')
      .lean()
      .exec();

    const availableSellerIds = new Set(
      availableSellers.map((seller) => seller._id.toString()),
    );

    return ads.filter((ad) => availableSellerIds.has(ad.seller.toString()));
  }

  async getAllAds() {
    return AdModel.find()
      .populate('brand', 'name')
      .populate('model', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getAdsBySeller(sellerId: string) {
    return AdModel.find({ seller: sellerId }).sort({ createdAt: -1 }).exec();
  }

  async countAdsBySeller(sellerId: string): Promise<number> {
    return AdModel.countDocuments({
      seller: sellerId,
    }).exec();
  }

  async findById(adId: string) {
    return AdModel.findById(adId).exec();
  }

  async findPublicAdById(adId: string) {
    const ad = await AdModel.findOne({
      _id: adId,
      status: AdStatus.ACTIVE,
    }).exec();

    if (!ad) {
      return null;
    }

    // Prevent direct access to ads from blocked sellers.
    const seller = await UserModel.exists({
      _id: ad.seller,
      isBlocked: { $ne: true },
    });

    return seller ? ad : null;
  }

  async updateAd(adId: string, update: UpdateAdData) {
    return AdModel.findByIdAndUpdate(adId, update, {
      new: true,
      runValidators: true,
    }).exec();
  }

  async deleteAd(adId: string) {
    return AdModel.findByIdAndDelete(adId).exec();
  }

  async incrementViews(adId: string) {
    // Use an atomic increment to avoid losing simultaneous views.
    return AdModel.findByIdAndUpdate(
      adId,
      { $inc: { totalViews: 1 } },
      { new: true },
    ).exec();
  }

  async getActiveSimilarAdsInRegion(ad: AdDocument) {
    return AdModel.find({
      brand: ad.brand,
      model: ad.model,
      status: AdStatus.ACTIVE,
      locationRegion: ad.locationRegion,
    }).exec();
  }

  async getActiveSimilarAdsAllCountry(ad: AdDocument) {
    return AdModel.find({
      brand: ad.brand,
      model: ad.model,
      status: AdStatus.ACTIVE,
    }).exec();
  }

  async getPendingForManager() {
    // Include ads awaiting review and ads with three failed corrections.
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
