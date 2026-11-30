import mongoose, { Schema } from 'mongoose';
import { IPaymentStatusEntry, ITransaction } from '../types';
import {
    DEFAULT_CURRENCY,
    DEFAULT_ITEM_TYPE,
    DEFAULT_PAYMENT_METHOD,
    PAYMENT_STATUS
} from '../constants';

const PaymentStatusEntrySchema = new Schema<IPaymentStatusEntry>(
    {
        status: { type: String, required: true },
        message: { type: String, required: true },
        timestamp: { type: Date, default: Date.now }
    },
    { _id: false }
);

const TransactionSchema = new Schema<ITransaction>(
    {
        order_id: { type: String, required: true, unique: true, index: true },
        user_id: { type: String, required: true, index: true },
        game_xsolla_id: { type: String, required: true, index: true },
        item_sku: { type: String, required: true },
        item_type: { type: String, enum: ['item', 'bundle', 'currency'], default: DEFAULT_ITEM_TYPE },
        amount: { type: Number, required: true, default: 0 },
        currency: { type: String, required: true, default: DEFAULT_CURRENCY },
        payment_method: { type: String, default: DEFAULT_PAYMENT_METHOD },
        card_last4: { type: String, default: '' },
        status: {
            type: String,
            enum: Object.values(PAYMENT_STATUS),
            default: PAYMENT_STATUS.PENDING,
            index: true
        },
        payment_status_history: { type: [PaymentStatusEntrySchema], default: [] }
    },
    { timestamps: true, collection: 'transactions' }
);

TransactionSchema.index({ game_xsolla_id: 1, status: 1, createdAt: -1 });
TransactionSchema.index({ user_id: 1, createdAt: -1 });

export const Transaction =
    mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
