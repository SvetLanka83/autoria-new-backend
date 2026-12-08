import { UserModel } from '../models/user.model';
import { AccountType } from '../enums/account-type.enum';

class UserRepository {
  public async getAllUsers() {
    return UserModel.find()
      .select('-password -refreshToken -__v')
      .sort({ createdAt: -1 })
      .lean();
  }

  public async findById(id: string) {
    return UserModel.findById(id);
  }

  public async updateBlockedStatus(id: string, isBlocked: boolean) {
    return UserModel.findByIdAndUpdate(
      id,
      {
        $set: {
          isBlocked,
          refreshToken: null,
        },
      },
      { new: true },
    );
  }

  public async upgradeToPremium(userId: string, allowedRoles: string[]) {
    return UserModel.findOneAndUpdate(
      {
        _id: userId,
        role: { $in: allowedRoles },
        accountType: AccountType.BASIC,
        isBlocked: false,
      },
      {
        $set: { accountType: AccountType.PREMIUM },
      },
      { new: true },
    );
  }
}

export const userRepository = new UserRepository();
