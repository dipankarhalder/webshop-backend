import mongoose, { Document, Schema } from 'mongoose';

export interface ITransaction extends Document {
    order_id: string;
    user_id: string;
    game_xsolla_id: string;
    item_sku: string;
    item_type: 'item' | 'bundle' | 'currency';
    amount: number;
    currency: string;
    payment_method: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    createdAt: Date;
    updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
    {
        order_id: { type: String, required: true, unique: true, index: true },
        user_id: { type: String, required: true, index: true },
        game_xsolla_id: { type: String, required: true, index: true },
        item_sku: { type: String, required: true },
        item_type: { type: String, enum: ['item', 'bundle', 'currency'], default: 'item' },
        amount: { type: Number, required: true, min: 0 },
        currency: { type: String, required: true, default: 'USD' },
        payment_method: { type: String, default: 'card' },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'pending',
            index: true
        }
    },
    { timestamps: true, collection: 'transactions' }
);

TransactionSchema.index({ game_xsolla_id: 1, status: 1, createdAt: -1 });
TransactionSchema.index({ user_id: 1, createdAt: -1 });

export const Transaction =
    mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
