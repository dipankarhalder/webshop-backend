import { Document } from 'mongoose';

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
