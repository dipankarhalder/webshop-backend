import mongoose, { Schema } from 'mongoose';
import { IGame, IGameCustomImage } from '../types';
import { STATUS_ACTIVE } from '../constants';

const GameCustomImageSchema = new Schema<IGameCustomImage>(
    {
        image: { type: String, required: true },
        purpose: { type: String, required: true },
        status: { type: String, default: STATUS_ACTIVE }
    },
    { timestamps: true }
);

const GameSchema = new Schema<IGame>(
    {
        game_xsolla_id: { type: String, required: true, unique: true, index: true },
        game_xsolla_name: { type: String, required: true },
        game_xsolla_desc: { type: String, default: '' },
        game_xsolla_profileImg: { type: String, default: '' },
        game_xsolla_status: { type: String, default: STATUS_ACTIVE },
        custom_images: { type: [GameCustomImageSchema], default: [] }
    },
    { timestamps: true, collection: 'games' }
);

GameSchema.index({ game_xsolla_status: 1, createdAt: -1 });
GameSchema.index({ game_xsolla_name: 'text', game_xsolla_desc: 'text' });

export const Game = mongoose.models.Game || mongoose.model<IGame>('Game', GameSchema);
