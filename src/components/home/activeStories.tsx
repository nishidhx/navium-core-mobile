import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { ChatItem } from "@/components/chat/ChatSort";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useSyncExternalStore } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export type ActiveStoriesProps = {
    contacts: ChatItem[];
    onComposePress?: () => void;
};

export const ActiveStories = ({ contacts, onComposePress }: ActiveStoriesProps) => {
    const router = useRouter();
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );

    const openChat = (contact: ChatItem) => {
        const targetId = contact.title ?? contact.id;
        if (!targetId) return;
        router.push({
            pathname: "/chat/[id]",
            params: { id: targetId, image: contact.image ?? "" },
        });
    };

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: currentTheme.textColor }]}>
                    Active Circles
                </Text>
                <Pressable onPress={() => router.push("/accounts/(tabs)/chats")}>
                    <Text style={styles.seeAllText}>All chats</Text>
                </Pressable>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {onComposePress ? (
                    <Pressable onPress={onComposePress} style={styles.storyItem}>
                        <View
                            style={[
                                styles.storyRing,
                                styles.newPostRing,
                                {
                                    borderColor: "#60a5fa",
                                    backgroundColor: currentTheme.SecondaryBackgroundColor,
                                },
                            ]}
                        >
                            <Ionicons name="create-outline" size={24} color="#60a5fa" />
                        </View>
                        <Text
                            numberOfLines={1}
                            style={[styles.storyName, { color: currentTheme.secondaryFontColor }]}
                        >
                            New post
                        </Text>
                    </Pressable>
                ) : null}

                {contacts.slice(0, 10).map((contact) => {
                    const hasUnread = (contact.unreadCount ?? 0) > 0;
                    const shortName = (contact.title ?? "Chat").split(" ")[0];
                    const source = contact.image
                        ? { uri: contact.image }
                        : require("../../../assets/images/profile.png");

                    return (
                        <Pressable
                            key={contact.id}
                            onPress={() => openChat(contact)}
                            style={styles.storyItem}
                        >
                            <View
                                style={[
                                    styles.storyRing,
                                    {
                                        borderColor: hasUnread
                                            ? "#0460FF"
                                            : currentTheme.borderColor,
                                    },
                                ]}
                            >
                                <Image source={source} style={styles.storyAvatar} />
                                {hasUnread ? <View style={styles.onlineDot} /> : null}
                            </View>
                            <Text
                                numberOfLines={1}
                                style={[styles.storyName, { color: currentTheme.textColor }]}
                            >
                                {shortName}
                            </Text>
                        </Pressable>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        marginBottom: 14,
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: "700",
    },
    seeAllText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#60a5fa",
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 14,
    },
    storyItem: {
        width: 66,
        alignItems: "center",
        gap: 6,
    },
    storyRing: {
        width: 62,
        height: 62,
        borderRadius: 31,
        borderWidth: 2,
        padding: 3,
        alignItems: "center",
        justifyContent: "center",
    },
    newPostRing: {
        borderStyle: "dashed",
    },
    storyAvatar: {
        width: "100%",
        height: "100%",
        borderRadius: 28,
    },
    onlineDot: {
        position: "absolute",
        right: 1,
        bottom: 1,
        width: 13,
        height: 13,
        borderRadius: 7,
        backgroundColor: "#22c55e",
        borderWidth: 2,
        borderColor: "#100f0f",
    },
    storyName: {
        fontSize: 12,
        fontWeight: "500",
        textAlign: "center",
    },
});
