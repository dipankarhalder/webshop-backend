import mongoose, { Document, Schema } from 'mongoose';

export interface IBundle extends Document {
    game_xsolla_id: string;
    bundle_sku: string;
    bundle_name: string;
    bundle_desc?: string;
    bundle_long_desc?: string;
    is_free: boolean;
    is_show_in_store: boolean;
    bundle_status: boolean;
    per_user_limit: number;
    per_item_limit: number;
    image_url?: string;
    prices: any[];
    vc_prices: any[];
    attributes: any[];
    content: Array<{ sku: string; quantity: number }>;
    createdAt: Date;
    updatedAt: Date;
}

const BundleSchema = new Schema<IBundle>(
    {
        game_xsolla_id: { type: String, required: true, index: true },
        bundle_sku: { type: String, required: true, unique: true, index: true },
        bundle_name: { type: String, required: true },
        bundle_desc: { type: String, default: '' },
        bundle_long_desc: { type: String, default: '' },
        is_free: { type: Boolean, default: false },
        is_show_in_store: { type: Boolean, default: true },
        bundle_status: { type: Boolean, default: true },
        per_user_limit: { type: Number, default: 2 },
        per_item_limit: { type: Number, default: 1 },
        image_url: { type: String, default: '' },
        prices: { type: Schema.Types.Mixed, default: [] },
        vc_prices: { type: Schema.Types.Mixed, default: [] },
        attributes: { type: Schema.Types.Mixed, default: [] },
        content: { type: Schema.Types.Mixed, default: [] }
    },
    { timestamps: true, collection: 'bundles' }
);

BundleSchema.index({ game_xsolla_id: 1, bundle_sku: 1 }, { unique: true });
BundleSchema.index({ bundle_name: 'text', bundle_desc: 'text' });

export const Bundle = mongoose.models.Bundle || mongoose.model<IBundle>('Bundle', BundleSchema);
