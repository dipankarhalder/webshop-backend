import mongoose, { Schema } from 'mongoose';
import { IVirtualItem } from '../types';
import { DEFAULT_GROUP_ID } from '../constants';

const VirtualItemSchema = new Schema<IVirtualItem>(
    {
        game_xsolla_id: { type: String, required: true, index: true },
        virtual_item_sku: { type: String, required: true, unique: true, index: true },
        virtual_item_name: { type: String, required: true },
        virtual_item_desc: { type: String, default: '' },
        virtual_item_long_desc: { type: String, default: '' },
        group_external_id: { type: String, default: DEFAULT_GROUP_ID },
        virtual_item_status: { type: Boolean, default: true },
        is_show_in_store: { type: Boolean, default: true },
        is_free: { type: Boolean, default: false },
        image_url: { type: String, default: '' },
        prices: { type: Schema.Types.Mixed, default: [] },
        vc_prices: { type: Schema.Types.Mixed, default: [] },
        attributes: { type: Schema.Types.Mixed, default: [] }
    },
    { timestamps: true, collection: 'virtual_items' }
);

VirtualItemSchema.index({ game_xsolla_id: 1, virtual_item_sku: 1 }, { unique: true });
VirtualItemSchema.index({ virtual_item_name: 'text', virtual_item_desc: 'text' });

export const VirtualItem = mongoose.models.VirtualItem || mongoose.model<IVirtualItem>('VirtualItem', VirtualItemSchema);
