import { AdViewModel } from '../models/ad-view.model';

class AdViewRepository {
  // Create a view log record.
  async createView(adId: string): Promise<void> {
    await AdViewModel.create({ ad: adId });
  }

  // Count how many views ad has in given time range.
  async countViewsInRange(adId: string, from: Date, to: Date): Promise<number> {
    return AdViewModel.countDocuments({
      ad: adId,
      viewedAt: {
        $gte: from,
        $lte: to,
      },
    }).exec();
  }
}

export const adViewRepository = new AdViewRepository();
