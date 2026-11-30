export interface AuthTokenResponseData {
    admin_user_id: string;
    admin_user_email: string;
    token: string;
    accessToken: string;
    refreshToken: string;
}

export interface SignInRequestBody {
    admin_email: string;
    admin_password: string;
}
