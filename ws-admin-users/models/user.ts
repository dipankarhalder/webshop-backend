import mongoose, { Document, Schema } from 'mongoose';

export interface IShopUser extends Document {
    email: string;
    username: string;
    status: 'active' | 'blocked';
    is_tagged: boolean;
    wishlist: string[];
    linked_accounts: Array<{ provider: string; external_id: string }>;
    createdAt: Date;
    updatedAt: Date;
}

const ShopUserSchema = new Schema<IShopUser>(
    {
        email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
        username: { type: String, required: true, trim: true },
        status: { type: String, enum: ['active', 'blocked'], default: 'active', index: true },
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
