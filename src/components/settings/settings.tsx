
import {
    getCurrentThemeMode,
    getCurrentThemeObject,
    setThemeMode,
    subscribeToTheme,
    ThemeMode,
} from "@/constants/theme";
import { HomeFeedFilter } from "@/data/data";
import {
    AppSettings,
    getAppSettings,
    initializeAppSettings,
    resetAppSettings,
    subscribeToAppSettings,
    updateAppSettings,
} from "@/lib/settingsStorage";
import { SecureStorage } from "@/services/secureStore";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    useColorScheme,
    View,
} from "react-native";

type SettingsModalKind =
    | "preferences"
    | "notifications"
    | "privacy"
    | "help"
    | "about"
    | null;

const THEME_MODES: { label: string; value: ThemeMode }[] = [
    { label: "System", value: "system" },
    { label: "Light", value: "light" },
    { label: "Dark", value: "dark" },
];

const FEED_FILTERS: HomeFeedFilter[] = ["All", "Following", "Popular", "Saved"];

export default function Settings() {
    const router = useRouter();
    const systemScheme = useColorScheme();
    const themeStyle = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const themeMode = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeMode,
        getCurrentThemeMode
    );
    const appSettings = useSyncExternalStore(
        subscribeToAppSettings,
        getAppSettings,
        getAppSettings
    );
    const [activeModal, setActiveModal] = useState<SettingsModalKind>(null);

    useEffect(() => {
        initializeAppSettings();
    }, []);

    const handleThemeChange = async (mode: ThemeMode) => {
        const resolvedSystem = systemScheme === "dark" ? "dark" : "light";
        await setThemeMode(mode, resolvedSystem);
    };

    const handleLogout = () => {
        Alert.alert("Logout", "Are you sure you want to logout?", [
            {
                text: "Cancel",
                onPress: () => {},
                style: "cancel",
            },
            {
                text: "Logout",
                onPress: async () => {
                    try {
                        await SecureStorage.clear();
                        router.replace("/home");
                    } catch (error) {
                        console.error("Logout error:", error);
                        Alert.alert("Error", "Failed to logout. Please try again.");
                    }
                },
                style: "destructive",
            },
        ]);
    };

    const renderToggleRow = (
        label: string,
        description: string,
        settingKey: keyof Pick<
            AppSettings,
            | "compactCards"
            | "pushNotifications"
            | "directMessageAlerts"
            | "mentionAlerts"
            | "privateAccount"
            | "readReceipts"
            | "showActivityStatus"
        >
    ) => (
        <View
            key={settingKey}
            style={[
                styles.modalOptionRow,
                { borderBottomColor: themeStyle.borderBottomColor },
            ]}
        >
            <View style={styles.optionTextColumn}>
                <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                    {label}
                </Text>
                <Text
                    style={[
                        styles.optionSubtext,
                        { color: themeStyle.secondaryFontColor },
                    ]}
                >
                    {description}
                </Text>
            </View>
            <Switch
                value={appSettings[settingKey]}
                onValueChange={(value) => {
                    void updateAppSettings({ [settingKey]: value });
                }}
                thumbColor={themeStyle.switchThumbColor}
                trackColor={themeStyle.switchTrackColor}
            />
        </View>
    );

    const appVersion = Constants.expoConfig?.version ?? "1.0.0";

    return (
        <View
            style={[styles.container, { backgroundColor: themeStyle.backgroundColor }]}
        >
            <View
                style={[
                    styles.header,
                    { borderBottomColor: themeStyle.borderBottomColor },
                ]}
            >
                <Text style={[styles.title, { color: themeStyle.textColor }]}>
                    Settings
                </Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.section}>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: themeStyle.sectionTitleColor },
                        ]}
                    >
                        Appearance
                    </Text>

                    <View
                        style={[
                            styles.themeSelectorRow,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            Theme
                        </Text>
                        <View style={styles.segmentedControl}>
                            {THEME_MODES.map((item) => {
                                const selected = themeMode === item.value;
                                return (
                                    <Pressable
                                        key={item.value}
                                        onPress={() => handleThemeChange(item.value)}
                                        style={[
                                            styles.segmentButton,
                                            {
                                                borderColor: selected
                                                    ? "#0460FF"
                                                    : themeStyle.borderColor,
                                                backgroundColor: selected
                                                    ? "#0460FF"
                                                    : themeStyle.SecondaryBackgroundColor,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.segmentText,
                                                {
                                                    color: selected
                                                        ? "#ffffff"
                                                        : themeStyle.textColor,
                                                },
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </View>

                    <View
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                    >
                        <View style={styles.optionTextColumn}>
                            <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                                Compact feed cards
                            </Text>
                            <Text
                                style={[
                                    styles.optionSubtext,
                                    { color: themeStyle.secondaryFontColor },
                                ]}
                            >
                                Fit more posts on the Home feed
                            </Text>
                        </View>
                        <Switch
                            value={appSettings.compactCards}
                            onValueChange={(value) => {
                                void updateAppSettings({ compactCards: value });
                            }}
                            thumbColor={themeStyle.switchThumbColor}
                            trackColor={themeStyle.switchTrackColor}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: themeStyle.sectionTitleColor },
                        ]}
                    >
                        Account & Options
                    </Text>

                    <Pressable
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                        onPress={() => setActiveModal("preferences")}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            Preferences
                        </Text>
                        <View style={styles.valueArrowRow}>
                            <Text
                                style={[
                                    styles.optionValue,
                                    { color: themeStyle.secondaryFontColor },
                                ]}
                            >
                                {appSettings.defaultFeedFilter}
                            </Text>
                            <Text
                                style={[
                                    styles.optionArrow,
                                    { color: themeStyle.optionArrowColor },
                                ]}
                            >
                                ›
                            </Text>
                        </View>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                        onPress={() => setActiveModal("notifications")}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            Notifications
                        </Text>
                        <View style={styles.valueArrowRow}>
                            <Text
                                style={[
                                    styles.optionValue,
                                    { color: themeStyle.secondaryFontColor },
                                ]}
                            >
                                {appSettings.pushNotifications ? "On" : "Off"}
                            </Text>
                            <Text
                                style={[
                                    styles.optionArrow,
                                    { color: themeStyle.optionArrowColor },
                                ]}
                            >
                                ›
                            </Text>
                        </View>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                        onPress={() => setActiveModal("privacy")}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            Privacy
                        </Text>
                        <View style={styles.valueArrowRow}>
                            <Text
                                style={[
                                    styles.optionValue,
                                    { color: themeStyle.secondaryFontColor },
                                ]}
                            >
                                {appSettings.privateAccount ? "Private" : "Public"}
                            </Text>
                            <Text
                                style={[
                                    styles.optionArrow,
                                    { color: themeStyle.optionArrowColor },
                                ]}
                            >
                                ›
                            </Text>
                        </View>
                    </Pressable>
                </View>

                <View style={styles.section}>
                    <Text
                        style={[
                            styles.sectionTitle,
                            { color: themeStyle.sectionTitleColor },
                        ]}
                    >
                        Support
                    </Text>

                    <Pressable
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                        onPress={() => setActiveModal("help")}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            Help Center
                        </Text>
                        <Text
                            style={[
                                styles.optionArrow,
                                { color: themeStyle.optionArrowColor },
                            ]}
                        >
                            ›
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.optionButton,
                            { borderBottomColor: themeStyle.borderBottomColor },
                        ]}
                        onPress={() => setActiveModal("about")}
                    >
                        <Text style={[styles.optionText, { color: themeStyle.textColor }]}>
                            About
                        </Text>
                        <View style={styles.valueArrowRow}>
                            <Text
                                style={[
                                    styles.optionValue,
                                    { color: themeStyle.secondaryFontColor },
                                ]}
                            >
                                v{appVersion}
                            </Text>
                            <Text
                                style={[
                                    styles.optionArrow,
                                    { color: themeStyle.optionArrowColor },
                                ]}
                            >
                                ›
                            </Text>
                        </View>
                    </Pressable>
                </View>

                <Pressable
                    style={[
                        styles.logoutButton,
                        { backgroundColor: themeStyle.logoutButtonBackground },
                    ]}
                    onPress={handleLogout}
                >
                    <Text
                        style={[
                            styles.logoutButtonText,
                            { color: themeStyle.logoutButtonTextColor },
                        ]}
                    >
                        Logout
                    </Text>
                </Pressable>
            </ScrollView>

            <Modal
                visible={activeModal !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setActiveModal(null)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setActiveModal(null)}
                >
                    <Pressable
                        onPress={(e) => e.stopPropagation()}
                        style={[
                            styles.modalSheet,
                            {
                                backgroundColor: themeStyle.backgroundColor,
                                borderColor: themeStyle.borderColor,
                            },
                        ]}
                    >
                        {activeModal === "preferences" ? (
                            <View style={styles.modalBody}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: themeStyle.textColor },
                                    ]}
                                >
                                    Feed Preferences
                                </Text>
                                <Text
                                    style={[
                                        styles.modalDescription,
                                        { color: themeStyle.secondaryFontColor },
                                    ]}
                                >
                                    Choose which filter loads by default on your Home feed.
                                </Text>
                                <View style={styles.filterChipsWrap}>
                                    {FEED_FILTERS.map((filter) => {
                                        const active =
                                            appSettings.defaultFeedFilter === filter;
                                        return (
                                            <Pressable
                                                key={filter}
                                                onPress={() =>
                                                    updateAppSettings({
                                                        defaultFeedFilter: filter,
                                                    })
                                                }
                                                style={[
                                                    styles.filterChip,
                                                    {
                                                        borderColor: active
                                                            ? "#0460FF"
                                                            : themeStyle.borderColor,
                                                        backgroundColor: active
                                                            ? "#0460FF"
                                                            : themeStyle.SecondaryBackgroundColor,
                                                    },
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.filterChipText,
                                                        {
                                                            color: active
                                                                ? "#ffffff"
                                                                : themeStyle.textColor,
                                                        },
                                                    ]}
                                                >
                                                    {filter}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                                <Pressable
                                    onPress={async () => {
                                        await resetAppSettings();
                                        await handleThemeChange("system");
                                    }}
                                    style={[
                                        styles.resetButton,
                                        { borderColor: themeStyle.borderColor },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.resetButtonText,
                                            { color: themeStyle.textColor },
                                        ]}
                                    >
                                        Reset all options to defaults
                                    </Text>
                                </Pressable>
                            </View>
                        ) : null}

                        {activeModal === "notifications" ? (
                            <View style={styles.modalBody}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: themeStyle.textColor },
                                    ]}
                                >
                                    Notifications
                                </Text>
                                {renderToggleRow(
                                    "Push notifications",
                                    "Allow alerts while Navium is in the background",
                                    "pushNotifications"
                                )}
                                {renderToggleRow(
                                    "Direct messages",
                                    "Notify when someone sends you a chat message",
                                    "directMessageAlerts"
                                )}
                                {renderToggleRow(
                                    "Mentions & replies",
                                    "Notify when people interact with your posts",
                                    "mentionAlerts"
                                )}
                            </View>
                        ) : null}

                        {activeModal === "privacy" ? (
                            <View style={styles.modalBody}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: themeStyle.textColor },
                                    ]}
                                >
                                    Privacy
                                </Text>
                                {renderToggleRow(
                                    "Private account",
                                    "Only approved followers can view your posts",
                                    "privateAccount"
                                )}
                                {renderToggleRow(
                                    "Read receipts",
                                    "Show checkmarks when messages are read",
                                    "readReceipts"
                                )}
                                {renderToggleRow(
                                    "Activity status",
                                    "Let active circles see when you are online",
                                    "showActivityStatus"
                                )}
                            </View>
                        ) : null}

                        {activeModal === "help" ? (
                            <View style={styles.modalBody}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: themeStyle.textColor },
                                    ]}
                                >
                                    Help Center
                                </Text>
                                <Text
                                    style={[
                                        styles.modalDescription,
                                        { color: themeStyle.secondaryFontColor },
                                    ]}
                                >
                                    • Tap any contact in Active Circles or Post Cards to jump straight into a chat.{"\n"}
                                    • Use the + button on Home to share text, photos, or videos.{"\n"}
                                    • Tap ••• on any post for Save, Share, Hide, or Delete options.
                                </Text>
                            </View>
                        ) : null}

                        {activeModal === "about" ? (
                            <View style={styles.modalBody}>
                                <Text
                                    style={[
                                        styles.modalTitle,
                                        { color: themeStyle.textColor },
                                    ]}
                                >
                                    About Navium
                                </Text>
                                <Text
                                    style={[
                                        styles.modalDescription,
                                        { color: themeStyle.secondaryFontColor },
                                    ]}
                                >
                                    Keep it simple. Less typing, more talking.{"\n\n"}
                                    Version: {appVersion}{"\n"}
                                    Build: Expo SDK 57
                                </Text>
                            </View>
                        ) : null}

                        <Pressable
                            onPress={() => setActiveModal(null)}
                            style={styles.doneButton}
                        >
                            <Text style={styles.doneButtonText}>Done</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingTop: 30,
        flex: 1,
        backgroundColor: "#100f0f",
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#2a2a2d",
    },
    title: {
        color: "#ffffff",
        fontSize: 28,
        fontWeight: "700",
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingTop: 16,
        paddingBottom: 110,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        color: "#8f8f8f",
        fontSize: 12,
        fontWeight: "600",
        marginLeft: 16,
        marginBottom: 8,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    themeSelectorRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        gap: 12,
    },
    segmentedControl: {
        flexDirection: "row",
        gap: 6,
    },
    segmentButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14,
        borderWidth: 1,
    },
    segmentText: {
        fontSize: 12,
        fontWeight: "600",
    },
    optionButton: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#1b1a1c",
        gap: 12,
    },
    optionTextColumn: {
        flex: 1,
        gap: 2,
    },
    optionText: {
        color: "#f5f5f5",
        fontSize: 16,
        fontWeight: "500",
    },
    optionSubtext: {
        fontSize: 12,
    },
    valueArrowRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    optionValue: {
        fontSize: 14,
        fontWeight: "500",
    },
    optionArrow: {
        color: "#8f8f8f",
        fontSize: 18,
    },
    logoutButton: {
        marginHorizontal: 16,
        marginTop: 12,
        backgroundColor: "#8B0000",
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: "center",
    },
    logoutButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "700",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        justifyContent: "flex-end",
        padding: 16,
    },
    modalSheet: {
        borderRadius: 22,
        borderWidth: 1,
        padding: 18,
        gap: 14,
    },
    modalBody: {
        gap: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    modalDescription: {
        fontSize: 14,
        lineHeight: 20,
    },
    modalOptionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: 1,
        gap: 12,
    },
    filterChipsWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 4,
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
    },
    filterChipText: {
        fontSize: 13,
        fontWeight: "600",
    },
    resetButton: {
        marginTop: 4,
        paddingVertical: 11,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: "center",
    },
    resetButtonText: {
        fontSize: 13,
        fontWeight: "600",
    },
    doneButton: {
        paddingVertical: 12,
        borderRadius: 14,
        backgroundColor: "#0460FF",
        alignItems: "center",
    },
    doneButtonText: {
        color: "#ffffff",
        fontSize: 15,
        fontWeight: "700",
    },
});
