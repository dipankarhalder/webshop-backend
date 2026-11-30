import mongoose, { Document, Schema } from 'mongoose';

export interface IAdminUser extends Document {
    admin_user_email: string;
    admin_user_password: string;
    admin_user_status: string;
    refresh_token?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
    {
        admin_user_email: { type: String, required: true, unique: true, trim: true, lowercase: true },
        admin_user_password: { type: String, required: true },
        admin_user_status: { type: String, default: 'Y' },
        refresh_token: { type: String, default: null }
    },
    { timestamps: true, collection: 'admin_users' }
);

export const AdminUser =
    mongoose.models.AdminUser || mongoose.model<IAdminUser>('AdminUser', AdminUserSchema);
