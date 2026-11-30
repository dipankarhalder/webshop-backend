import mongoose, { Document, Schema } from 'mongoose';

export interface IVirtualItem extends Document {
    game_xsolla_id: string;
    virtual_item_sku: string;
    virtual_item_name: string;
    virtual_item_desc?: string;
    virtual_item_long_desc?: string;
    group_external_id?: string;
    virtual_item_status: boolean;
    is_show_in_store: boolean;
    is_free: boolean;
    image_url?: string;
    prices: Array<{
        currency: string;
        amount: number;
        is_default?: boolean;
        is_enabled?: boolean;
    }>;
    vc_prices: Array<{
        sku: string;
        amount: number;
        is_default?: boolean;
        is_enabled?: boolean;
    }>;
    attributes: Array<{
        external_id: string;
        values: Array<{ external_id: string; value?: string }>;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

const VirtualItemSchema = new Schema<IVirtualItem>(
    {
        game_xsolla_id: { type: String, required: true, index: true },
        virtual_item_sku: { type: String, required: true, unique: true, index: true },
        virtual_item_name: { type: String, required: true },
        virtual_item_desc: { type: String, default: '' },
        virtual_item_long_desc: { type: String, default: '' },
        group_external_id: { type: String, default: 'default-group' },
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
