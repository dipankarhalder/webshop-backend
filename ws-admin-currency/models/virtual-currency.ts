import mongoose, { Schema } from 'mongoose';
import { IVirtualCurrency } from '../types';
import { DEFAULT_ORDER } from '../constants';

const VirtualCurrencySchema = new Schema<IVirtualCurrency>(
    {
        game_xsolla_id: { type: String, required: true, index: true },
        currency_sku: { type: String, required: true, unique: true, index: true },
        currency_name: { type: String, required: true },
        description: { type: String, default: '' },
        long_description: { type: String, default: '' },
        is_free: { type: Boolean, default: false },
        is_enabled: { type: Boolean, default: true },
        order: { type: Number, default: DEFAULT_ORDER },
        image_url: { type: String, default: '' },
        prices: { type: Schema.Types.Mixed, default: [] },
        attributes: { type: Schema.Types.Mixed, default: [] }
    },
    { timestamps: true, collection: 'virtual_currencies' }
);

VirtualCurrencySchema.index({ game_xsolla_id: 1, currency_sku: 1 }, { unique: true });
VirtualCurrencySchema.index({ currency_name: 'text', description: 'text' });

export const VirtualCurrency =
    mongoose.models.VirtualCurrency || mongoose.model<IVirtualCurrency>('VirtualCurrency', VirtualCurrencySchema);
