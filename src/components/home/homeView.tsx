import { Container } from "@/components/screen/container";
import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import {
    chats,
    HomeFeedFilter,
    HomePost,
    HomePostTag,
    initialHomePosts,
    PostMedia,
} from "@/data/data";
import {
    getAppSettings,
    initializeAppSettings,
    subscribeToAppSettings,
} from "@/lib/settingsStorage";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
    FlatList,
    ListRenderItem,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { ActiveStories } from "./activeStories";
import { FeedFilterBar } from "./feedFilterBar";
import { HomeHeader } from "./homeHeader";
import { PostCard } from "./postCard";
import { QuickPostBox } from "./quickPostBox";

type PostReactionConfig = {
    flagKey: "liked" | "reposted" | "bookmarked";
    countKey: "likes" | "reposts" | "bookmarks";
};

const REACTION_CONFIGS: Record<"like" | "repost" | "bookmark", PostReactionConfig> = {
    like: { flagKey: "liked", countKey: "likes" },
    repost: { flagKey: "reposted", countKey: "reposts" },
    bookmark: { flagKey: "bookmarked", countKey: "bookmarks" },
};

export const HomeView = () => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const appSettings = useSyncExternalStore(
        subscribeToAppSettings,
        getAppSettings,
        getAppSettings
    );
    const [posts, setPosts] = useState<HomePost[]>(initialHomePosts);
    const [activeFilter, setActiveFilter] = useState<HomeFeedFilter>(
        appSettings.defaultFeedFilter
    );
    const [showComposer, setShowComposer] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        initializeAppSettings().then((loaded) => {
            setActiveFilter(loaded.defaultFeedFilter);
        });
    }, []);

    const unreadChatsCount = useMemo(
        () => chats.reduce((sum, chat) => sum + (chat.unreadCount ?? 0), 0),
        []
    );

    const savedCount = useMemo(
        () => posts.filter((post) => post.bookmarked).length,
        [posts]
    );

    const filteredPosts = useMemo(() => {
        if (activeFilter === "Following") {
            return posts.filter((post) => post.isFollowing);
        }
        if (activeFilter === "Popular") {
            return [...posts].sort(
                (a, b) => b.likes + b.reposts - (a.likes + a.reposts)
            );
        }
        if (activeFilter === "Saved") {
            return posts.filter((post) => post.bookmarked);
        }
        return posts;
    }, [posts, activeFilter]);

    const toggleReaction = useCallback(
        (postId: string, reaction: "like" | "repost" | "bookmark") => {
            const { flagKey, countKey } = REACTION_CONFIGS[reaction];
            setPosts((prev) =>
                prev.map((post) => {
                    if (post.id !== postId) return post;
                    const active = Boolean(post[flagKey]);
                    return {
                        ...post,
                        [flagKey]: !active,
                        [countKey]: Math.max(0, post[countKey] + (active ? -1 : 1)),
                    };
                })
            );
        },
        []
    );

    const handlePublish = useCallback(
        ({
            title,
            body,
            tag,
            media,
        }: {
            title: string;
            body: string;
            tag: HomePostTag;
            media?: PostMedia[];
        }) => {
            const newPost: HomePost = {
                id: `post-${Date.now()}`,
                authorName: "Nishidh Singh",
                authorHandle: "@xnishidh",
                title,
                body,
                tag,
                media,
                createdAt: "Just now",
                isFollowing: true,
                likes: 0,
                reposts: 0,
                comments: 0,
                bookmarks: 0,
            };
            setPosts((prev) => [newPost, ...prev]);
            setShowComposer(false);
            if (activeFilter === "Saved") {
                setActiveFilter("All");
            }
        },
        [activeFilter]
    );

    const handleRemovePost = useCallback((postId: string) => {
        setPosts((prev) => prev.filter((post) => post.id !== postId));
    }, []);

    const handleRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(() => {
            setRefreshing(false);
        }, 450);
    }, []);

    const renderPost: ListRenderItem<HomePost> = useCallback(
        ({ item }) => (
            <PostCard
                post={item}
                compact={appSettings.compactCards}
                onToggleLike={(id) => toggleReaction(id, "like")}
                onToggleRepost={(id) => toggleReaction(id, "repost")}
                onToggleBookmark={(id) => toggleReaction(id, "bookmark")}
                onHidePost={handleRemovePost}
                onDeletePost={handleRemovePost}
            />
        ),
        [toggleReaction, handleRemovePost, appSettings.compactCards]
    );

    return (
        <Container style={styles.container}>
            <FlatList
                data={filteredPosts}
                keyExtractor={(item) => item.id}
                renderItem={renderPost}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor="#60a5fa"
                    />
                }
                ListHeaderComponent={
                    <View>
                        <HomeHeader
                            unreadChatsCount={unreadChatsCount}
                            onComposePress={() => setShowComposer((prev) => !prev)}
                        />
                        <ActiveStories
                            contacts={chats}
                            onComposePress={() => setShowComposer(true)}
                        />
                        {showComposer ? (
                            <QuickPostBox
                                onPublish={handlePublish}
                                onCancel={() => setShowComposer(false)}
                            />
                        ) : null}
                        <FeedFilterBar
                            activeFilter={activeFilter}
                            onSelectFilter={setActiveFilter}
                            savedCount={savedCount}
                        />
                    </View>
                }
                ListEmptyComponent={
                    <View
                        style={[
                            styles.emptyCard,
                            {
                                backgroundColor: currentTheme.SecondaryBackgroundColor,
                                borderColor: currentTheme.borderColor,
                            },
                        ]}
                    >
                        <Text style={[styles.emptyTitle, { color: currentTheme.textColor }]}>
                            Nothing here yet
                        </Text>
                        <Text
                            style={[
                                styles.emptySubtitle,
                                { color: currentTheme.secondaryFontColor },
                            ]}
                        >
                            {activeFilter === "Saved"
                                ? "Bookmark posts from the feed to find them quickly here."
                                : "No posts match this filter right now."}
                        </Text>
                    </View>
                }
            />
        </Container>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingTop: 54,
    },
    listContent: {
        paddingBottom: 100,
    },
    emptyCard: {
        marginHorizontal: 16,
        marginTop: 8,
        padding: 24,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: "center",
        gap: 6,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "700",
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: "center",
        lineHeight: 19,
    },
});
