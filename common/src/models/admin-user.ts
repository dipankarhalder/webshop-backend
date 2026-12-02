import mongoose, { Document, Schema } from 'mongoose';

export interface IAdminUser extends Document {
    admin_user_email: string;
    admin_user_password: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    country_code?: string;
    country?: string;
    admin_user_status: string;
    refresh_token?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
    {
        admin_user_email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        admin_user_password: { type: String, required: true },
        first_name: { type: String, trim: true, default: '' },
        last_name: { type: String, trim: true, default: '' },
        phone: { type: String, trim: true, default: '' },
        country_code: { type: String, trim: true, default: '' },
        country: { type: String, trim: true, default: '' },
        admin_user_status: { type: String, default: 'Y' },
        refresh_token: { type: String, default: null }
    },
    { timestamps: true, collection: 'admin_users' }
);

export const AdminUser =
    mongoose.models.AdminUser || mongoose.model<IAdminUser>('AdminUser', AdminUserSchema);
