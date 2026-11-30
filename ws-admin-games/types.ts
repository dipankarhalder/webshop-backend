import { Document } from 'mongoose';

export interface IGameCustomImage {
    image: string;
    purpose: 'game_page' | 'home_page' | string;
    status: string;
}

export interface IGame extends Document {
    game_xsolla_id: string;
    game_xsolla_name: string;
    game_xsolla_desc?: string;
    game_xsolla_profileImg?: string;
    game_xsolla_status: string;
    custom_images: IGameCustomImage[];
    createdAt: Date;
    updatedAt: Date;
}
