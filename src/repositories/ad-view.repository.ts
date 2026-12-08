import { Types } from 'mongoose';

import { AdViewModel } from '../models/ad-view.model';

class AdViewRepository {
  private getStartOfDay(date: Date): Date {
    const result = new Date(date);

    result.setUTCHours(0, 0, 0, 0);

    return result;
  }

  async createView(adId: string): Promise<void> {
    const date = this.getStartOfDay(new Date());

    await AdViewModel.updateOne(
      {
        ad: new Types.ObjectId(adId),
        date,
      },
      {
        $inc: { count: 1 },
      },
      {
        upsert: true,
      },
    ).exec();
  }

  async countViewsInRange(adId: string, from: Date, to: Date): Promise<number> {
    const result = await AdViewModel.aggregate<{
      total: number;
    }>([
      {
        $match: {
          ad: new Types.ObjectId(adId),
          date: {
            $gte: this.getStartOfDay(from),
            $lte: this.getStartOfDay(to),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$count' },
        },
      },
    ]).exec();

    return result[0]?.total ?? 0;
  }
}

export const adViewRepository = new AdViewRepository();
