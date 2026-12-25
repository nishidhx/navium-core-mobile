import { STORAGE_KEYS } from "@/constants/storage";
import { SecureStorage } from "@/services/secureStore";


export class AuthStoarge {
    public static async saveUser(user: any) {
        await SecureStorage.set(STORAGE_KEYS.USER, user);
    }

    public static async getUser(): Promise<any | null> {
        const data = await SecureStorage.get(STORAGE_KEYS.USER) as any;

        // SecureStorage.get may return void; ensure we only attempt to parse when a string is returned
        if (typeof data === "string" && data.length > 0) {
            return JSON.parse(data);
        }

        return null;
    }
    public static async getAccessToken(): Promise<string | null> {
        return SecureStorage.get(
            STORAGE_KEYS.ACCESS_TOKEN
        );
    }

    public static async setAccessToken(value: string): Promise<void> {
        return SecureStorage.set(STORAGE_KEYS.ACCESS_TOKEN, value);
    }

    public static async getCookieToken(): Promise<string | null> {
        return SecureStorage.get(STORAGE_KEYS.PLT_TK);
    }

    public static async setCookieToken(value: string): Promise<void> {
        return SecureStorage.set(STORAGE_KEYS.PLT_TK, value);
    }
}

export const extractPltTkFromHeaders = (headers: Headers): string | null => {
    const setCookie = headers.get("set-cookie");
    if (!setCookie) return null;
    const match = /(?:^|,\s*|\s)plt_tk=([^;,\s]+)/i.exec(setCookie);
    return match?.[1] ?? null;
};

export const persistAuthSession = async (
    response: Response,
    data: Record<string, unknown>
): Promise<boolean> => {
    const pltTk =
        extractPltTkFromHeaders(response.headers) ??
        (typeof data.plt_tk === "string" ? data.plt_tk : null);

    if (pltTk) {
        await AuthStoarge.setCookieToken(pltTk);
    }

    const bearerToken =
        (typeof data.token === "string" ? data.token : null) ??
        (typeof data.accessToken === "string" ? data.accessToken : null);

    const fallbackSessionMarker =
        pltTk ??
        bearerToken ??
        (typeof data.refreshToken === "string" ? data.refreshToken : null) ??
        (typeof data.crsf === "string" ? data.crsf : null);

    if (!fallbackSessionMarker && !pltTk) {
        return false;
    }

    await AuthStoarge.setAccessToken(
        bearerToken ?? pltTk ?? (fallbackSessionMarker as string)
    );
    return true;
};
