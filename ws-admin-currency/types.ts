import { Document } from 'mongoose';

export interface ICurrencyPrice {
    currency: string;
    amount: number;
    is_default?: boolean;
    is_enabled?: boolean;
}

export interface ICurrencyAttribute {
    external_id: string;
    values: Array<{ external_id: string; value?: string }>;
}

export interface IVirtualCurrency extends Document {
    game_xsolla_id: string;
    currency_sku: string;
    currency_name: string;
    description?: string;
    long_description?: string;
    is_free: boolean;
    is_enabled: boolean;
    order?: number;
    image_url?: string;
    prices: ICurrencyPrice[];
    attributes: ICurrencyAttribute[];
    createdAt: Date;
    updatedAt: Date;
}
