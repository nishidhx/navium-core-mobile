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
import { AuthStoarge } from "@/lib/authStorage";
import {
    getAppSettings,
    initializeAppSettings,
    subscribeToAppSettings,
} from "@/lib/settingsStorage";
import {
    createPost,
    fetchUserPosts,
    fetchUserProfile,
    isDemoSession,
    UserPost,
} from "@/services/profileService";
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
    const [currentUser, setCurrentUser] = useState<{
        displayName: string;
        firstName: string;
        handle: string;
        avatarUrl?: string;
    }>({
        displayName: "Navium User",
        firstName: "User",
        handle: "@user",
    });
    const [activeFilter, setActiveFilter] = useState<HomeFeedFilter>(
        appSettings.defaultFeedFilter
    );
    const [showComposer, setShowComposer] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const mapRemoteUserPost = useCallback((remote: UserPost): HomePost => {
        const fullName =
            [remote.user?.firstname, remote.user?.lastname]
                .filter(Boolean)
                .join(" ")
                .trim() ||
            remote.user?.username ||
            "User";
        const handle = remote.user?.username ? `@${remote.user.username}` : "@user";
        const lines = (remote.description || "").split(/\n+/);
        const title = lines[0]?.trim() || "Post";
        const body = lines.slice(1).join("\n").trim();

        return {
            id: remote.id,
            authorName: fullName,
            authorHandle: handle,
            title,
            body,
            tag: "Update",
            media: remote.media?.map((m) => ({
                uri: m.url,
                type: m.type?.toLowerCase().includes("video") ? "video" : "image",
            })),
            createdAt: "Recent",
            isFollowing: true,
            likes: remote.analytics?.likeCount ?? remote.likes?.length ?? 0,
            reposts: remote.analytics?.respostCount ?? remote.reposts?.length ?? 0,
            comments: remote.analytics?.commentCount ?? remote.comments?.length ?? 0,
            bookmarks: remote.analytics?.bookmarkCount ?? 0,
        };
    }, []);

    const syncHomeData = useCallback(async () => {
        try {
            const cached = (await AuthStoarge.getUser()) as Record<string, unknown> | null;
            if (cached && typeof cached === "object") {
                const first =
                    typeof cached.firstname === "string"
                        ? cached.firstname
                        : typeof cached.name === "string"
                        ? cached.name.split(/\s+/)[0]
                        : "";
                const last =
                    typeof cached.lastname === "string"
                        ? cached.lastname
                        : typeof cached.name === "string"
                        ? cached.name.split(/\s+/).slice(1).join(" ")
                        : "";
                const username =
                    typeof cached.username === "string" ? cached.username : "";
                const avatar =
                    typeof cached.image_url === "string" ? cached.image_url : undefined;
                if (first || username) {
                    setCurrentUser({
                        displayName: [first, last].filter(Boolean).join(" ").trim() || username,
                        firstName: first || username,
                        handle: username ? `@${username}` : "@user",
                        avatarUrl: avatar,
                    });
                }
            }
        } catch {
            // Ignore cache read error
        }

        if (await isDemoSession()) return;

        const [profileRes, postsRes] = await Promise.allSettled([
            fetchUserProfile(),
            fetchUserPosts(),
        ]);

        if (profileRes.status === "fulfilled") {
            const p = profileRes.value;
            const displayName =
                [p.firstname, p.lastname].filter(Boolean).join(" ").trim() ||
                p.username;
            setCurrentUser({
                displayName,
                firstName: p.firstname || p.username,
                handle: p.username ? `@${p.username}` : "@user",
                avatarUrl: p.image_url || undefined,
            });
        }

        if (postsRes.status === "fulfilled" && postsRes.value.length > 0) {
            const remoteMapped = postsRes.value.map(mapRemoteUserPost);
            setPosts((prev) => {
                const remoteIds = new Set(remoteMapped.map((item) => item.id));
                const remaining = prev.filter((item) => !remoteIds.has(item.id));
                return [...remoteMapped, ...remaining];
            });
        }
    }, [mapRemoteUserPost]);

    useEffect(() => {
        initializeAppSettings().then((loaded) => {
            setActiveFilter(loaded.defaultFeedFilter);
        });
        void syncHomeData();
    }, [syncHomeData]);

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
        async ({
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
            const isDefaultTitle = title === "Quick update" || title === "Shared media";
            const description =
                !isDefaultTitle && body
                    ? `${title}\n${body}`
                    : body || title;

            let createdId = `post-${Date.now()}`;
            let authorName = currentUser.displayName;
            let authorHandle = currentUser.handle;

            if (!(await isDemoSession())) {
                const created = await createPost({
                    description,
                    media: media?.map((item) => ({
                        url: item.uri,
                        type: item.type === "video" ? "VIDEO" : "IMAGE",
                    })),
                });
                createdId = created.id;
                if (created.user?.username) {
                    authorHandle = `@${created.user.username}`;
                }
            }

            const newPost: HomePost = {
                id: createdId,
                authorName,
                authorHandle,
                authorAvatar: currentUser.avatarUrl,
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
        [activeFilter, currentUser]
    );

    const handleRemovePost = useCallback((postId: string) => {
        setPosts((prev) => prev.filter((post) => post.id !== postId));
    }, []);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await syncHomeData();
        setRefreshing(false);
    }, [syncHomeData]);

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
                            userName={currentUser.firstName}
                            avatarUrl={currentUser.avatarUrl}
                            onComposePress={() => setShowComposer((prev) => !prev)}
                        />
                        <ActiveStories
                            contacts={chats}
                            onComposePress={() => setShowComposer(true)}
                        />
                        {showComposer ? (
                            <QuickPostBox
                                avatarUrl={currentUser.avatarUrl}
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
