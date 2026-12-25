import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { HomePost } from "@/data/data";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as ExpoImage } from "expo-image";
import { useRouter } from "expo-router";
import { useState, useSyncExternalStore } from "react";
import { Image, Modal, Pressable, Share, StyleSheet, Text, View } from "react-native";

export type PostCardProps = {
    post: HomePost;
    compact?: boolean;
    onToggleLike: (postId: string) => void;
    onToggleRepost: (postId: string) => void;
    onToggleBookmark: (postId: string) => void;
    onHidePost?: (postId: string) => void;
    onDeletePost?: (postId: string) => void;
};

export const PostCard = ({
    post,
    compact = false,
    onToggleLike,
    onToggleRepost,
    onToggleBookmark,
    onHidePost,
    onDeletePost,
}: PostCardProps) => {
    const router = useRouter();
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const [optionsVisible, setOptionsVisible] = useState(false);

    const isOwnPost = post.authorHandle === "@xnishidh";

    const avatarSource = post.authorAvatar
        ? { uri: post.authorAvatar }
        : require("../../../assets/images/profile.png");

    const openAuthorChat = () => {
        setOptionsVisible(false);
        router.push({
            pathname: "/chat/[id]",
            params: {
                id: post.authorName,
                image: post.authorAvatar ?? "",
            },
        });
    };

    const handleShare = async () => {
        setOptionsVisible(false);
        try {
            await Share.share({
                message: `${post.authorName}: ${post.title}${post.body ? `\n\n${post.body}` : ""}`,
            });
        } catch {
            // User dismissed share sheet
        }
    };

    return (
        <View
            style={[
                styles.card,
                compact && styles.compactCard,
                {
                    backgroundColor: currentTheme.SecondaryBackgroundColor,
                    borderColor: currentTheme.borderColor,
                },
            ]}
        >
            <View style={styles.header}>
                <Pressable onPress={openAuthorChat} style={styles.authorRow}>
                    <Image source={avatarSource} style={styles.avatar} />
                    <View style={styles.authorMeta}>
                        <View style={styles.nameRow}>
                            <Text
                                numberOfLines={1}
                                style={[styles.authorName, { color: currentTheme.textColor }]}
                            >
                                {post.authorName}
                            </Text>
                            <Text style={[styles.dot, { color: currentTheme.secondaryFontColor }]}>
                                ·
                            </Text>
                            <Text
                                style={[styles.createdAt, { color: currentTheme.secondaryFontColor }]}
                            >
                                {post.createdAt}
                            </Text>
                        </View>
                        <Text
                            numberOfLines={1}
                            style={[styles.authorHandle, { color: currentTheme.secondaryFontColor }]}
                        >
                            {post.authorHandle}
                        </Text>
                    </View>
                </Pressable>

                <View style={styles.headerRight}>
                    <View style={styles.tagBadge}>
                        <Text style={styles.tagText}>{post.tag}</Text>
                    </View>
                    <Pressable
                        onPress={openAuthorChat}
                        accessibilityLabel={`Message ${post.authorName}`}
                        style={[styles.dmButton, { borderColor: currentTheme.borderColor }]}
                    >
                        <Ionicons
                            name="paper-plane-outline"
                            size={15}
                            color={currentTheme.textColor}
                        />
                    </Pressable>
                    <Pressable
                        onPress={() => setOptionsVisible(true)}
                        accessibilityLabel="Post options"
                        style={[styles.dmButton, { borderColor: currentTheme.borderColor }]}
                    >
                        <Ionicons
                            name="ellipsis-horizontal"
                            size={15}
                            color={currentTheme.textColor}
                        />
                    </Pressable>
                </View>
            </View>

            <View style={styles.content}>
                <Text style={[styles.postTitle, { color: currentTheme.textColor }]}>
                    {post.title}
                </Text>
                {post.body ? (
                    <Text style={[styles.postBody, { color: currentTheme.secondaryFontColor }]}>
                        {post.body}
                    </Text>
                ) : null}
            </View>

            {post.media && post.media.length > 0 ? (
                <View
                    style={[
                        styles.mediaGrid,
                        post.media.length === 1 && styles.singleMediaContainer,
                    ]}
                >
                    {post.media.map((item) => (
                        <View
                            key={item.uri}
                            style={[
                                styles.mediaItem,
                                post.media?.length === 1
                                    ? styles.singleMediaItem
                                    : styles.multiMediaItem,
                                { borderColor: currentTheme.borderColor },
                            ]}
                        >
                            <ExpoImage
                                source={{ uri: item.uri }}
                                style={styles.mediaImage}
                                contentFit="cover"
                            />
                            {item.type === "video" ? (
                                <View style={styles.videoOverlay}>
                                    <Ionicons name="play-circle" size={34} color="#ffffff" />
                                </View>
                            ) : null}
                        </View>
                    ))}
                </View>
            ) : null}

            <View style={[styles.actionsRow, { borderTopColor: currentTheme.borderColor }]}>
                <Pressable
                    onPress={() => onToggleLike(post.id)}
                    style={styles.actionButton}
                >
                    <Ionicons
                        name={post.liked ? "heart" : "heart-outline"}
                        size={18}
                        color={post.liked ? "#ef4444" : currentTheme.secondaryFontColor}
                    />
                    <Text
                        style={[
                            styles.actionText,
                            {
                                color: post.liked ? "#ef4444" : currentTheme.secondaryFontColor,
                            },
                        ]}
                    >
                        {post.likes}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => onToggleRepost(post.id)}
                    style={styles.actionButton}
                >
                    <Ionicons
                        name="repeat"
                        size={18}
                        color={post.reposted ? "#22c55e" : currentTheme.secondaryFontColor}
                    />
                    <Text
                        style={[
                            styles.actionText,
                            {
                                color: post.reposted
                                    ? "#22c55e"
                                    : currentTheme.secondaryFontColor,
                            },
                        ]}
                    >
                        {post.reposts}
                    </Text>
                </Pressable>

                <Pressable onPress={openAuthorChat} style={styles.actionButton}>
                    <Ionicons
                        name="chatbubble-outline"
                        size={17}
                        color={currentTheme.secondaryFontColor}
                    />
                    <Text style={[styles.actionText, { color: currentTheme.secondaryFontColor }]}>
                        {post.comments}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={() => onToggleBookmark(post.id)}
                    style={styles.actionButton}
                >
                    <Ionicons
                        name={post.bookmarked ? "bookmark" : "bookmark-outline"}
                        size={17}
                        color={post.bookmarked ? "#60a5fa" : currentTheme.secondaryFontColor}
                    />
                    <Text
                        style={[
                            styles.actionText,
                            {
                                color: post.bookmarked
                                    ? "#60a5fa"
                                    : currentTheme.secondaryFontColor,
                            },
                        ]}
                    >
                        {post.bookmarks}
                    </Text>
                </Pressable>
            </View>

            <Modal
                visible={optionsVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setOptionsVisible(false)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setOptionsVisible(false)}
                >
                    <Pressable
                        onPress={(e) => e.stopPropagation()}
                        style={[
                            styles.optionsSheet,
                            {
                                backgroundColor: currentTheme.backgroundColor,
                                borderColor: currentTheme.borderColor,
                            },
                        ]}
                    >
                        <Text style={[styles.optionsTitle, { color: currentTheme.textColor }]}>
                            Post Options
                        </Text>

                        <Pressable
                            onPress={() => {
                                onToggleBookmark(post.id);
                                setOptionsVisible(false);
                            }}
                            style={[
                                styles.optionRow,
                                { borderBottomColor: currentTheme.borderBottomColor },
                            ]}
                        >
                            <Ionicons
                                name={post.bookmarked ? "bookmark" : "bookmark-outline"}
                                size={18}
                                color="#60a5fa"
                            />
                            <Text style={[styles.optionLabel, { color: currentTheme.textColor }]}>
                                {post.bookmarked ? "Remove from Saved" : "Save post"}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={openAuthorChat}
                            style={[
                                styles.optionRow,
                                { borderBottomColor: currentTheme.borderBottomColor },
                            ]}
                        >
                            <Ionicons
                                name="chatbubble-ellipses-outline"
                                size={18}
                                color={currentTheme.textColor}
                            />
                            <Text style={[styles.optionLabel, { color: currentTheme.textColor }]}>
                                Message {post.authorName}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={handleShare}
                            style={[
                                styles.optionRow,
                                { borderBottomColor: currentTheme.borderBottomColor },
                            ]}
                        >
                            <Ionicons
                                name="share-outline"
                                size={18}
                                color={currentTheme.textColor}
                            />
                            <Text style={[styles.optionLabel, { color: currentTheme.textColor }]}>
                                Share post
                            </Text>
                        </Pressable>

                        {onHidePost ? (
                            <Pressable
                                onPress={() => {
                                    setOptionsVisible(false);
                                    onHidePost(post.id);
                                }}
                                style={[
                                    styles.optionRow,
                                    { borderBottomColor: currentTheme.borderBottomColor },
                                ]}
                            >
                                <Ionicons
                                    name="eye-off-outline"
                                    size={18}
                                    color={currentTheme.secondaryFontColor}
                                />
                                <Text
                                    style={[styles.optionLabel, { color: currentTheme.textColor }]}
                                >
                                    Hide from feed
                                </Text>
                            </Pressable>
                        ) : null}

                        {isOwnPost && onDeletePost ? (
                            <Pressable
                                onPress={() => {
                                    setOptionsVisible(false);
                                    onDeletePost(post.id);
                                }}
                                style={[
                                    styles.optionRow,
                                    { borderBottomColor: currentTheme.borderBottomColor },
                                ]}
                            >
                                <Ionicons name="trash-outline" size={18} color="#ef4444" />
                                <Text style={[styles.optionLabel, { color: "#ef4444" }]}>
                                    Delete post
                                </Text>
                            </Pressable>
                        ) : null}

                        <Pressable
                            onPress={() => setOptionsVisible(false)}
                            style={[
                                styles.cancelOptionButton,
                                { backgroundColor: currentTheme.SecondaryBackgroundColor },
                            ]}
                        >
                            <Text style={[styles.cancelOptionText, { color: currentTheme.textColor }]}>
                                Cancel
                            </Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        gap: 12,
    },
    compactCard: {
        padding: 12,
        marginBottom: 8,
        gap: 8,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    authorRow: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
    },
    authorMeta: {
        flex: 1,
        minWidth: 0,
    },
    nameRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    authorName: {
        flexShrink: 1,
        fontSize: 15,
        fontWeight: "700",
    },
    dot: {
        fontSize: 13,
    },
    createdAt: {
        fontSize: 12,
    },
    authorHandle: {
        fontSize: 12,
        marginTop: 1,
    },
    headerRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    tagBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: "rgba(96, 165, 250, 0.14)",
    },
    tagText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#60a5fa",
    },
    dmButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    content: {
        gap: 5,
    },
    postTitle: {
        fontSize: 16,
        fontWeight: "700",
        lineHeight: 22,
    },
    postBody: {
        fontSize: 14,
        lineHeight: 20,
    },
    mediaGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    singleMediaContainer: {
        flexDirection: "column",
    },
    mediaItem: {
        borderRadius: 14,
        borderWidth: 1,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#111827",
    },
    singleMediaItem: {
        width: "100%",
        height: 210,
    },
    multiMediaItem: {
        width: "48.5%",
        height: 140,
    },
    mediaImage: {
        width: "100%",
        height: "100%",
    },
    videoOverlay: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: "rgba(0, 0, 0, 0.28)",
        alignItems: "center",
        justifyContent: "center",
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 10,
        borderTopWidth: 1,
    },
    actionButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingVertical: 4,
        paddingHorizontal: 6,
    },
    actionText: {
        fontSize: 13,
        fontWeight: "600",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        justifyContent: "flex-end",
        padding: 16,
    },
    optionsSheet: {
        borderRadius: 22,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 14,
    },
    optionsTitle: {
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 8,
        textAlign: "center",
    },
    optionRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    optionLabel: {
        fontSize: 15,
        fontWeight: "500",
    },
    cancelOptionButton: {
        marginTop: 12,
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: "center",
    },
    cancelOptionText: {
        fontSize: 15,
        fontWeight: "700",
    },
});
