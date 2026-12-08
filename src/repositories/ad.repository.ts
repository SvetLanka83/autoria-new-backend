import { Types } from 'mongoose';
import type { QueryFilter, InferSchemaType } from 'mongoose';
import type { AdQueryDto } from '../interfaces/ad.interface';
import { Currency } from '../enums/currency.enum';
import { AdStatus } from '../enums/ad-status.enum';
import { AdModel } from '../models/ad.model';
import { UserModel } from '../models/user.model';

export type AdDocument = InstanceType<typeof AdModel>;

type AdData = InferSchemaType<typeof AdModel.schema>;
type CreateAdData = ConstructorParameters<typeof AdModel>[0];

type UpdateAdData = Partial<
  Pick<
    AdDocument,
    | 'title'
    | 'description'
    | 'contactPhone'
    | 'locationRegion'
    | 'locationCity'
    | 'priceValue'
    | 'priceCurrency'
    | 'status'
    | 'profanityCheckAttempts'
  >
> & {
  brand?: Types.ObjectId;
  model?: Types.ObjectId;
};

class AdRepository {
  async createAd(data: CreateAdData) {
    return AdModel.create(data);
  }

  async getActiveAds(query: AdQueryDto, rates: Record<Currency, number>) {
    const {
      page,
      limit,
      brandId,
      modelId,
      region,
      minPrice,
      maxPrice,
      search,
    } = query;

    const filter: QueryFilter<AdData> = {
      status: AdStatus.ACTIVE,
    };

    // Filter by brand.
    if (brandId) {
      filter.brand = new Types.ObjectId(brandId);
    }

    // Filter by model.
    if (modelId) {
      filter.model = new Types.ObjectId(modelId);
    }

    // Filter by region.
    if (region) {
      filter.locationRegion = region;
    }

    // Search by title and description.
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        {
          title: {
            $regex: escapedSearch,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: escapedSearch,
            $options: 'i',
          },
        },
      ];
    }

    // Compare prices in USD.
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.$and = [
        {
          $or: Object.values(Currency).map((currency) => {
            const multiplier = rates[Currency.USD] / rates[currency];

            return {
              priceCurrency: currency,
              priceValue: {
                ...(minPrice !== undefined
                  ? { $gte: minPrice * multiplier }
                  : {}),
                ...(maxPrice !== undefined
                  ? { $lte: maxPrice * multiplier }
                  : {}),
              },
            };
          }),
        },
      ];
    }

    const skip = (page - 1) * limit;

    const result = await AdModel.aggregate<{
      ads: AdData[];
      total: { count: number }[];
    }>([
      { $match: filter },

      // Find sellers directly in MongoDB.
      {
        $lookup: {
          from: UserModel.collection.name,
          localField: 'seller',
          foreignField: '_id',
          pipeline: [
            {
              $match: {
                isBlocked: { $ne: true },
              },
            },
            {
              $project: {
                _id: 1,
              },
            },
          ],
          as: 'sellerInfo',
        },
      },

      // Exclude ads from blocked or missing sellers.
      {
        $match: {
          'sellerInfo.0': { $exists: true },
        },
      },

      { $unset: 'sellerInfo' },

      // Get paginated ads and total count.
      {
        $facet: {
          ads: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: skip },
            { $limit: limit },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ]).exec();

    // Convert aggregation results to Mongoose documents.
    const ads = (result[0]?.ads ?? []).map((ad) => AdModel.hydrate(ad));

    await AdModel.populate(ads, [
      { path: 'brand', select: 'name' },
      { path: 'model', select: 'name' },
    ]);

    const total = result[0]?.total[0]?.count ?? 0;

    return {
      ads,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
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
      status: {
        $in: [AdStatus.ACTIVE, AdStatus.REQUIRES_REVIEW],
      },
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
        {
          status: AdStatus.REQUIRES_REVIEW,
        },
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
