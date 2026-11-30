import { Document } from 'mongoose';

export type TransactionStatus = 'initiated' | 'pending' | 'completed' | 'failed' | 'refunded';
export type TransactionItemType = 'item' | 'bundle' | 'currency';

export interface IPaymentStatusEntry {
    status: string;
    message: string;
    timestamp: Date;
}

export interface ITransaction extends Document {
    order_id: string;
    user_id: string;
    game_xsolla_id: string;
    item_sku: string;
    item_type: TransactionItemType;
    amount: number;
    currency: string;
    payment_method: string;
    card_last4?: string;
    status: TransactionStatus;
    payment_status_history: IPaymentStatusEntry[];
    createdAt: Date;
    updatedAt: Date;
}
