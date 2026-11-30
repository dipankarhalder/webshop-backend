import mongoose, { Schema } from 'mongoose';
import { IShopUser } from '../types';
import { USER_STATUS } from '../constants';

const ShopUserSchema = new Schema<IShopUser>(
    {
        email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
        username: { type: String, required: true, trim: true },
        password: { type: String, select: false },
        refresh_token: { type: String, default: null, select: false },
        status: { type: String, enum: Object.values(USER_STATUS), default: USER_STATUS.ACTIVE, index: true },
        is_tagged: { type: Boolean, default: true, index: true },
        wishlist: { type: [String], default: [] },
        linked_accounts: { type: Schema.Types.Mixed, default: [] }
    },
    { timestamps: true, collection: 'users' }
);

ShopUserSchema.index({ is_tagged: 1, status: 1, createdAt: -1 });
ShopUserSchema.index({ email: 'text', username: 'text' });

export const ShopUser =
    mongoose.models.ShopUser || mongoose.model<IShopUser>('ShopUser', ShopUserSchema);
