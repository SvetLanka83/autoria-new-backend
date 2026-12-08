import { Schema, model } from 'mongoose';

import { Permission } from '../enums/permission.enum';

const roleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    permissions: {
      type: [String],
      enum: Object.values(Permission),
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export const RoleModel = model('Role', roleSchema);
