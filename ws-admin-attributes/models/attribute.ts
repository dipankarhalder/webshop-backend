import mongoose, { Document, Schema } from 'mongoose';

export interface IAttributeValue {
    value_external_id: string;
    value: string;
    value_status: string;
}

export interface IAttribute extends Document {
    game_xsolla_id: string;
    external_id: string;
    attribute_name: string;
    attribute_status: string;
    values: IAttributeValue[];
    createdAt: Date;
    updatedAt: Date;
}

const AttributeValueSchema = new Schema<IAttributeValue>(
    {
        value_external_id: { type: String, required: true },
        value: { type: String, required: true },
        value_status: { type: String, default: 'Y' }
    },
    { timestamps: true }
);

const AttributeSchema = new Schema<IAttribute>(
    {
        game_xsolla_id: { type: String, required: true, index: true },
        external_id: { type: String, required: true, unique: true, index: true },
        attribute_name: { type: String, required: true },
        attribute_status: { type: String, default: 'Y' },
        values: { type: [AttributeValueSchema], default: [] }
    },
    { timestamps: true, collection: 'attributes' }
);

AttributeSchema.index({ game_xsolla_id: 1, external_id: 1 }, { unique: true });

export const Attribute = mongoose.models.Attribute || mongoose.model<IAttribute>('Attribute', AttributeSchema);
