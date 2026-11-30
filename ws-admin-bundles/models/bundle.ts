import mongoose, { Schema } from 'mongoose';
import { IBundle } from '../types';
import { DEFAULT_PER_ITEM_LIMIT, DEFAULT_PER_USER_LIMIT } from '../constants';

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
        per_user_limit: { type: Number, default: DEFAULT_PER_USER_LIMIT },
        per_item_limit: { type: Number, default: DEFAULT_PER_ITEM_LIMIT },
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
