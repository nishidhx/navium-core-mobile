import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import {
    BookmarkedPostItem,
    FeedPostSummary,
    formatCompactCount,
    formatProfileEpochDate,
    RepostedPostItem,
    UserPost,
    UserPostMedia,
} from "@/services/profileService";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as ExpoImage } from "expo-image";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

const tabItems = ["Posts", "Bookmarks", "Reposts"] as const;

type TabItem = (typeof tabItems)[number];

export type UserActiveProps = {
    posts?: UserPost[];
    bookmarks?: BookmarkedPostItem[];
    reposts?: RepostedPostItem[];
    isLoading?: boolean;
    postsError?: string | null;
    bookmarksError?: string | null;
    repostsError?: string | null;
    onToggleBookmark?: (post: FeedPostSummary) => void;
    onToggleRepost?: (post: FeedPostSummary) => void;
};

type CardRenderItem = {
    key: string;
    post: FeedPostSummary;
    authorDisplayName: string;
    authorHandle?: string;
    timestampLabel?: string;
    comments?: Array<{ id: string; content: string }>;
    analytics?: UserPost["analytics"];
    likesCount?: number;
    repostsCount?: number;
    commentsCount?: number;
};

export const UserActive = ({
    posts = [],
    bookmarks = [],
    reposts = [],
    isLoading = false,
    postsError = null,
    bookmarksError = null,
    repostsError = null,
    onToggleBookmark,
    onToggleRepost,
}: UserActiveProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const [activeTab, setActiveTab] = useState<TabItem>("Posts");

    const bookmarkedPostIds = useMemo(
        () => new Set(bookmarks.map((item) => item.post?.id).filter(Boolean)),
        [bookmarks]
    );
    const repostedPostIds = useMemo(
        () => new Set(reposts.map((item) => item.post?.id).filter(Boolean)),
        [reposts]
    );

    const renderMediaGrid = (media?: UserPostMedia[]) => {
        if (!media || media.length === 0) return null;

        return (
            <View style={UserActiveStyles.mediaGrid}>
                {media.map((item) => {
                    const isVideo = item.type?.toLowerCase().includes("video");
                    return (
                        <View
                            key={item.id}
                            style={[
                                UserActiveStyles.mediaItem,
                                media.length === 1
                                    ? UserActiveStyles.singleMediaItem
                                    : UserActiveStyles.multiMediaItem,
                                { borderColor: currentTheme.borderColor },
                            ]}
                        >
                            <ExpoImage
                                source={{ uri: item.url }}
                                style={UserActiveStyles.mediaImage}
                                contentFit="cover"
                            />
                            {isVideo ? (
                                <View style={UserActiveStyles.videoOverlay}>
                                    <Ionicons name="play-circle" size={30} color="#ffffff" />
                                </View>
                            ) : null}
                        </View>
                    );
                })}
            </View>
        );
    };

    const renderEmptyOrLoading = (emptyTitle: string, emptyBody: string, error: string | null) => {
        if (isLoading) {
            return (
                <View style={UserActiveStyles.stateBox}>
                    <ActivityIndicator size="small" color="#60a5fa" />
                </View>
            );
        }

        return (
            <View
                style={[
                    UserActiveStyles.card,
                    UserActiveStyles.emptyCard,
                    {
                        backgroundColor: currentTheme.SecondaryBackgroundColor,
                        borderColor: currentTheme.borderColor,
                    },
                ]}
            >
                <Text style={[UserActiveStyles.cardTitle, { color: currentTheme.textColor }]}>
                    {error ? `Could not load ${activeTab.toLowerCase()}` : emptyTitle}
                </Text>
                <Text
                    style={[
                        UserActiveStyles.cardDescription,
                        { color: currentTheme.secondaryFontColor, textAlign: "center" },
                    ]}
                >
                    {error ?? emptyBody}
                </Text>
            </View>
        );
    };

    const renderCard = ({
        key,
        post,
        authorDisplayName,
        authorHandle,
        timestampLabel,
        comments,
        analytics,
        likesCount,
        repostsCount,
        commentsCount,
    }: CardRenderItem) => {
        const isBookmarked = bookmarkedPostIds.has(post.id);
        const isReposted = repostedPostIds.has(post.id);

        return (
            <View
                key={key}
                style={[
                    UserActiveStyles.card,
                    {
                        backgroundColor: currentTheme.SecondaryBackgroundColor,
                        borderColor: currentTheme.borderColor,
                    },
                ]}
            >
                <View style={UserActiveStyles.postHeader}>
                    <View style={UserActiveStyles.authorGroup}>
                        <Text
                            numberOfLines={1}
                            style={[UserActiveStyles.authorName, { color: currentTheme.textColor }]}
                        >
                            {authorDisplayName}
                        </Text>
                        {authorHandle ? (
                            <Text
                                numberOfLines={1}
                                style={[
                                    UserActiveStyles.authorHandle,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                @{authorHandle}
                            </Text>
                        ) : null}
                        {timestampLabel ? (
                            <Text
                                style={[
                                    UserActiveStyles.timestampText,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                · {timestampLabel}
                            </Text>
                        ) : null}
                    </View>
                    {post.type ? (
                        <View style={UserActiveStyles.typePill}>
                            <Text style={UserActiveStyles.typePillText}>{post.type}</Text>
                        </View>
                    ) : null}
                </View>

                {post.description ? (
                    <Text style={[UserActiveStyles.cardDescription, { color: currentTheme.textColor }]}>
                        {post.description}
                    </Text>
                ) : null}

                {renderMediaGrid(post.media)}

                {comments && comments.length > 0 ? (
                    <View
                        style={[
                            UserActiveStyles.commentsBox,
                            { borderTopColor: currentTheme.borderBottomColor },
                        ]}
                    >
                        {comments.slice(0, 2).map((comment) => (
                            <Text
                                key={comment.id}
                                numberOfLines={2}
                                style={[
                                    UserActiveStyles.commentLine,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                • {comment.content}
                            </Text>
                        ))}
                    </View>
                ) : null}

                <View
                    style={[
                        UserActiveStyles.analyticsRow,
                        { borderTopColor: currentTheme.borderBottomColor },
                    ]}
                >
                    {analytics ? (
                        <>
                            <View style={UserActiveStyles.metricItem}>
                                <Ionicons
                                    name="heart-outline"
                                    size={14}
                                    color={currentTheme.secondaryFontColor}
                                />
                                <Text
                                    style={[
                                        UserActiveStyles.metricText,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {formatCompactCount(likesCount)}
                                </Text>
                            </View>
                            <View style={UserActiveStyles.metricItem}>
                                <Ionicons
                                    name="chatbubble-outline"
                                    size={13}
                                    color={currentTheme.secondaryFontColor}
                                />
                                <Text
                                    style={[
                                        UserActiveStyles.metricText,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {formatCompactCount(commentsCount)}
                                </Text>
                            </View>
                        </>
                    ) : null}

                    <Pressable
                        onPress={() => onToggleRepost?.(post)}
                        disabled={!onToggleRepost}
                        style={UserActiveStyles.metricItem}
                    >
                        <Ionicons
                            name="repeat"
                            size={15}
                            color={isReposted ? "#22c55e" : currentTheme.secondaryFontColor}
                        />
                        <Text
                            style={[
                                UserActiveStyles.metricText,
                                {
                                    color: isReposted
                                        ? "#22c55e"
                                        : currentTheme.secondaryFontColor,
                                },
                            ]}
                        >
                            {analytics
                                ? formatCompactCount(repostsCount)
                                : isReposted
                                ? "Reposted"
                                : "Repost"}
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => onToggleBookmark?.(post)}
                        disabled={!onToggleBookmark}
                        style={UserActiveStyles.metricItem}
                    >
                        <Ionicons
                            name={isBookmarked ? "bookmark" : "bookmark-outline"}
                            size={14}
                            color={isBookmarked ? "#60a5fa" : currentTheme.secondaryFontColor}
                        />
                        <Text
                            style={[
                                UserActiveStyles.metricText,
                                {
                                    color: isBookmarked
                                        ? "#60a5fa"
                                        : currentTheme.secondaryFontColor,
                                },
                            ]}
                        >
                            {analytics
                                ? formatCompactCount(analytics.bookmarkCount)
                                : isBookmarked
                                ? "Saved"
                                : "Save"}
                        </Text>
                    </Pressable>

                    {analytics ? (
                        <>
                            <View style={UserActiveStyles.metricItem}>
                                <Ionicons
                                    name="share-social-outline"
                                    size={13}
                                    color={currentTheme.secondaryFontColor}
                                />
                                <Text
                                    style={[
                                        UserActiveStyles.metricText,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {formatCompactCount(analytics.shareCount)}
                                </Text>
                            </View>
                            <View style={UserActiveStyles.metricItem}>
                                <Ionicons
                                    name="eye-outline"
                                    size={14}
                                    color={currentTheme.secondaryFontColor}
                                />
                                <Text
                                    style={[
                                        UserActiveStyles.metricText,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {formatCompactCount(analytics.viewCount)}
                                </Text>
                            </View>
                        </>
                    ) : null}
                </View>
            </View>
        );
    };

    const renderActiveTabContent = () => {
        if (activeTab === "Posts") {
            if (posts.length === 0) {
                return renderEmptyOrLoading(
                    "No posts yet",
                    "Posts you publish will appear here.",
                    postsError
                );
            }

            return posts.map((post) => {
                const fullName =
                    [post.user?.firstname, post.user?.lastname]
                        .filter(Boolean)
                        .join(" ")
                        .trim() ||
                    post.user?.username ||
                    "User";
                return renderCard({
                    key: `post-${post.id}`,
                    post: {
                        id: post.id,
                        description: post.description,
                        type: post.type,
                        media: post.media,
                        user: {
                            id: post.user?.id ?? "",
                            username: post.user?.username ?? "",
                        },
                    },
                    authorDisplayName: fullName,
                    authorHandle: post.user?.username,
                    comments: post.comments,
                    analytics: post.analytics,
                    likesCount: post.analytics?.likeCount ?? post.likes?.length ?? 0,
                    repostsCount: post.analytics?.respostCount ?? post.reposts?.length ?? 0,
                    commentsCount: post.analytics?.commentCount ?? post.comments?.length ?? 0,
                });
            });
        }

        if (activeTab === "Bookmarks") {
            const validBookmarks = bookmarks.filter((item) => Boolean(item.post));
            if (validBookmarks.length === 0) {
                return renderEmptyOrLoading(
                    "No bookmarks yet",
                    "Posts you bookmark will appear here.",
                    bookmarksError
                );
            }

            return validBookmarks.map((item) =>
                renderCard({
                    key: `bookmark-${item.id}`,
                    post: item.post,
                    authorDisplayName: item.post.user?.username || "User",
                    authorHandle: item.post.user?.username,
                })
            );
        }

        const validReposts = reposts.filter((item) => Boolean(item.post));
        if (validReposts.length === 0) {
            return renderEmptyOrLoading(
                "No reposts yet",
                "Posts you repost will appear here.",
                repostsError
            );
        }

        return validReposts.map((item) =>
            renderCard({
                key: `repost-${item.id}`,
                post: item.post,
                authorDisplayName: item.post.user?.username || "User",
                authorHandle: item.post.user?.username,
                timestampLabel: formatProfileEpochDate(item.createdAt),
            })
        );
    };

    return (
        <View
            style={[
                UserActiveStyles.UserActiveContainer,
                { backgroundColor: currentTheme.backgroundColor },
            ]}
        >
            <View style={UserActiveStyles.tabRow}>
                {tabItems.map((tab) => {
                    const isActive = tab === activeTab;
                    return (
                        <Pressable
                            key={tab}
                            style={[
                                UserActiveStyles.tabButton,
                                isActive && [
                                    UserActiveStyles.tabButtonActive,
                                    { backgroundColor: currentTheme.SecondaryBackgroundColor },
                                ],
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text
                                style={[
                                    UserActiveStyles.tabText,
                                    { color: currentTheme.textColor },
                                    isActive && UserActiveStyles.tabTextActive,
                                ]}
                            >
                                {tab}
                            </Text>
                            {isActive && <View style={UserActiveStyles.activeIndicator} />}
                        </Pressable>
                    );
                })}
            </View>
            <View style={UserActiveStyles.contentContainer}>{renderActiveTabContent()}</View>
        </View>
    );
};

const UserActiveStyles = StyleSheet.create({
    UserActiveContainer: {
        width: "100%",
        minHeight: 280,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: "#2a2a2d",
        backgroundColor: "#100f0f",
    },
    tabRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
    },
    tabButton: {
        alignItems: "center",
        paddingVertical: 10,
        minWidth: 80,
        paddingHorizontal: 12,
        borderRadius: 10,
    },
    tabButtonActive: {
        backgroundColor: "#161517",
    },
    tabText: {
        color: "#f5f5f5",
        fontSize: 14,
        fontWeight: "500",
    },
    tabTextActive: {
        color: "#ffffff",
        fontWeight: "700",
    },
    activeIndicator: {
        width: 24,
        height: 3,
        borderRadius: 2,
        marginTop: 6,
        backgroundColor: "#007aff",
    },
    contentContainer: {
        marginTop: 12,
        paddingBottom: 96,
    },
    card: {
        backgroundColor: "#1b1a1c",
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
    },
    cardTitle: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "700",
        marginBottom: 6,
    },
    cardDescription: {
        color: "#d0d0d0",
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 10,
    },
    stateBox: {
        paddingVertical: 32,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyCard: {
        alignItems: "center",
    },
    postHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
        gap: 8,
    },
    authorGroup: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
    },
    authorName: {
        flexShrink: 1,
        fontSize: 15,
        fontWeight: "700",
    },
    authorHandle: {
        fontSize: 13,
    },
    timestampText: {
        fontSize: 12,
    },
    typePill: {
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: 10,
        backgroundColor: "rgba(96, 165, 250, 0.14)",
    },
    typePillText: {
        color: "#60a5fa",
        fontSize: 11,
        fontWeight: "700",
        textTransform: "capitalize",
    },
    mediaGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 10,
    },
    mediaItem: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#111827",
    },
    singleMediaItem: {
        width: "100%",
        height: 190,
    },
    multiMediaItem: {
        width: "48.5%",
        height: 130,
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
    commentsBox: {
        borderTopWidth: 1,
        paddingTop: 8,
        marginBottom: 8,
        gap: 4,
    },
    commentLine: {
        fontSize: 12,
        lineHeight: 17,
    },
    analyticsRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        paddingTop: 10,
        marginTop: 2,
    },
    metricItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingVertical: 2,
    },
    metricText: {
        fontSize: 12,
        fontWeight: "600",
    },
});
