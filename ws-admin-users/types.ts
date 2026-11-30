import { Document } from 'mongoose';

export type UserStatus = 'active' | 'blocked';

export interface ILinkedAccount {
    provider: string;
    external_id: string;
}

export interface IShopUser extends Document {
    email: string;
    username: string;
    password?: string;
    refresh_token?: string | null;
    status: UserStatus;
    is_tagged: boolean;
    wishlist: string[];
    linked_accounts: ILinkedAccount[];
    createdAt: Date;
    updatedAt: Date;
}
