import { STORAGE_KEYS } from "@/constants/storage";
import { HomeFeedFilter } from "@/data/data";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type AppSettings = {
    defaultFeedFilter: HomeFeedFilter;
    compactCards: boolean;
    pushNotifications: boolean;
    directMessageAlerts: boolean;
    mentionAlerts: boolean;
    privateAccount: boolean;
    readReceipts: boolean;
    showActivityStatus: boolean;
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
    defaultFeedFilter: "All",
    compactCards: false,
    pushNotifications: true,
    directMessageAlerts: true,
    mentionAlerts: true,
    privateAccount: false,
    readReceipts: true,
    showActivityStatus: true,
};

let settingsState: AppSettings = { ...DEFAULT_APP_SETTINGS };
let initialized = false;
const listeners = new Set<() => void>();

const notifyListeners = () => {
    listeners.forEach((listener) => listener());
};

export const getAppSettings = (): AppSettings => settingsState;

export const subscribeToAppSettings = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const initializeAppSettings = async (): Promise<AppSettings> => {
    if (initialized) return settingsState;
    initialized = true;

    try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (raw) {
            const parsed = JSON.parse(raw) as Partial<AppSettings>;
            settingsState = { ...DEFAULT_APP_SETTINGS, ...parsed };
            notifyListeners();
        }
    } catch (error) {
        console.error("Failed to load app settings:", error);
    }

    return settingsState;
};

export const updateAppSettings = async (
    patch: Partial<AppSettings>
): Promise<AppSettings> => {
    settingsState = { ...settingsState, ...patch };
    notifyListeners();

    try {
        await AsyncStorage.setItem(
            STORAGE_KEYS.SETTINGS,
            JSON.stringify(settingsState)
        );
    } catch (error) {
        console.error("Failed to save app settings:", error);
    }

    return settingsState;
};

export const resetAppSettings = async (): Promise<AppSettings> => {
    settingsState = { ...DEFAULT_APP_SETTINGS };
    notifyListeners();

    try {
        await AsyncStorage.removeItem(STORAGE_KEYS.SETTINGS);
    } catch (error) {
        console.error("Failed to reset app settings:", error);
    }

    return settingsState;
};
