import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useSyncExternalStore } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

export type HomeHeaderProps = {
    unreadChatsCount?: number;
    userName?: string;
    avatarUrl?: string;
    onComposePress?: () => void;
};

export const HomeHeader = ({
    unreadChatsCount = 0,
    userName = "User",
    avatarUrl,
    onComposePress,
}: HomeHeaderProps) => {
    const router = useRouter();
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );

    return (
        <View style={styles.container}>
            <View style={styles.brandColumn}>
                <Text style={[styles.subtitle, { color: currentTheme.secondaryFontColor }]}>
                    Welcome back, {userName}
                </Text>
                <Text style={[styles.title, { color: currentTheme.textColor }]}>
                    Navium Home
                </Text>
            </View>

            <View style={styles.actionsRow}>
                <Pressable
                    onPress={() => router.push("/search")}
                    accessibilityLabel="Search users"
                    style={[
                        styles.iconButton,
                        {
                            backgroundColor: currentTheme.SecondaryBackgroundColor,
                            borderColor: currentTheme.borderColor,
                        },
                    ]}
                >
                    <Ionicons
                        name="search-outline"
                        size={19}
                        color={currentTheme.textColor}
                    />
                </Pressable>

                {onComposePress ? (
                    <Pressable
                        onPress={onComposePress}
                        accessibilityLabel="Create post"
                        style={[
                            styles.iconButton,
                            {
                                backgroundColor: currentTheme.SecondaryBackgroundColor,
                                borderColor: currentTheme.borderColor,
                            },
                        ]}
                    >
                        <Ionicons name="add" size={22} color={currentTheme.textColor} />
                    </Pressable>
                ) : null}

                <Pressable
                    onPress={() => router.push("/accounts/(tabs)/chats")}
                    accessibilityLabel="Open messages"
                    style={[
                        styles.iconButton,
                        {
                            backgroundColor: currentTheme.SecondaryBackgroundColor,
                            borderColor: currentTheme.borderColor,
                        },
                    ]}
                >
                    <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={19}
                        color={currentTheme.textColor}
                    />
                    {unreadChatsCount > 0 ? (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>
                                {unreadChatsCount > 99 ? "99+" : unreadChatsCount}
                            </Text>
                        </View>
                    ) : null}
                </Pressable>

                <Pressable
                    onPress={() => router.push("/accounts/(tabs)/profile")}
                    accessibilityLabel="Open profile"
                    style={[styles.avatarButton, { borderColor: currentTheme.borderColor }]}
                >
                    <Image
                        source={
                            avatarUrl && avatarUrl.trim().length > 0
                                ? { uri: avatarUrl.trim() }
                                : require("../../../assets/images/profile.png")
                        }
                        style={styles.avatar}
                    />
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    brandColumn: {
        flex: 1,
        minWidth: 0,
    },
    subtitle: {
        fontSize: 13,
        fontWeight: "500",
        marginBottom: 2,
    },
    title: {
        fontSize: 26,
        fontWeight: "800",
        letterSpacing: -0.4,
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    iconButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    badge: {
        position: "absolute",
        top: -4,
        right: -4,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        paddingHorizontal: 4,
        backgroundColor: "#0460FF",
        alignItems: "center",
        justifyContent: "center",
    },
    badgeText: {
        color: "#ffffff",
        fontSize: 10,
        fontWeight: "700",
    },
    avatarButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        borderWidth: 1,
        overflow: "hidden",
    },
    avatar: {
        width: "100%",
        height: "100%",
    },
});
