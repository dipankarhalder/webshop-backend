import { Document } from 'mongoose';

export interface IItemRealPrice {
    currency: string;
    amount: number;
    is_default?: boolean;
    is_enabled?: boolean;
}

export interface IItemVirtualPrice {
    sku: string;
    amount: number;
    is_default?: boolean;
    is_enabled?: boolean;
}

export interface IItemAttribute {
    external_id: string;
    values: Array<{ external_id: string; value?: string }>;
}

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
    prices: IItemRealPrice[];
    vc_prices: IItemVirtualPrice[];
    attributes: IItemAttribute[];
    createdAt: Date;
    updatedAt: Date;
}
