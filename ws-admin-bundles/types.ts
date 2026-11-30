import { Document } from 'mongoose';

export interface IBundleContentItem {
    sku: string;
    quantity: number;
}

export interface IBundlePrice {
    currency: string;
    amount: number;
    is_default?: boolean;
    is_enabled?: boolean;
}

export interface IBundleVirtualPrice {
    sku: string;
    amount: number;
    is_default?: boolean;
    is_enabled?: boolean;
}

export interface IBundleAttribute {
    external_id: string;
    values: Array<{ external_id: string; value?: string }>;
}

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
    prices: IBundlePrice[];
    vc_prices: IBundleVirtualPrice[];
    attributes: IBundleAttribute[];
    content: IBundleContentItem[];
    createdAt: Date;
    updatedAt: Date;
}
