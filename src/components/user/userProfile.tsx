"use client"
import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { AuthStoarge } from "@/lib/authStorage";
import {
    BookmarkedPostItem,
    bookmarkPost,
    FeedPostSummary,
    fetchMyBookmarks,
    fetchMyReposts,
    fetchUserPosts,
    fetchUserProfile,
    GraphQLRequestError,
    isDemoSession,
    RepostedPostItem,
    repostPost,
    subscribeToPostsChanged,
    unbookmarkPost,
    unrepostPost,
    UserPost,
    UserProfileData,
} from "@/services/profileService";
import { SecureStorage } from "@/services/secureStore";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { UserActive } from "./userActive";
import { UserIcon } from "./userIcon";
import { UserStats } from "./userStats";

const normalizeCachedUser = (raw: unknown): Partial<UserProfileData> | null => {
    if (!raw || typeof raw !== "object") return null;
    const record = raw as Record<string, unknown>;

    const fullName =
        typeof record.name === "string" ? record.name.trim().split(/\s+/) : [];
    const firstname =
        typeof record.firstname === "string"
            ? record.firstname
            : fullName[0] ?? "";
    const lastname =
        typeof record.lastname === "string"
            ? record.lastname
            : fullName.slice(1).join(" ");

    return {
        id: typeof record.id === "string" ? record.id : undefined,
        username: typeof record.username === "string" ? record.username : undefined,
        email: typeof record.email === "string" ? record.email : undefined,
        firstname,
        lastname,
        phone_number:
            typeof record.phone_number === "string"
                ? record.phone_number
                : typeof record.phoneNumber === "string"
                ? record.phoneNumber
                : undefined,
        DOB:
            typeof record.DOB === "string"
                ? record.DOB
                : typeof record.dob === "string"
                ? record.dob
                : undefined,
        banner: typeof record.banner === "string" ? record.banner : undefined,
        image_url: typeof record.image_url === "string" ? record.image_url : undefined,
        followersCount:
            typeof record.followersCount === "number" ? record.followersCount : 0,
        followingCount:
            typeof record.followingCount === "number" ? record.followingCount : 0,
        createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
    };
};

export const UserProfile = () => {
    const router = useRouter();
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const [profile, setProfile] = useState<Partial<UserProfileData> | null>(null);
    const [posts, setPosts] = useState<UserPost[]>([]);
    const [bookmarks, setBookmarks] = useState<BookmarkedPostItem[]>([]);
    const [reposts, setReposts] = useState<RepostedPostItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [needsRelogin, setNeedsRelogin] = useState(false);
    const [postsError, setPostsError] = useState<string | null>(null);
    const [bookmarksError, setBookmarksError] = useState<string | null>(null);
    const [repostsError, setRepostsError] = useState<string | null>(null);

    const handleSignInRedirect = useCallback(async () => {
        try {
            await SecureStorage.clear();
        } catch {
            // Ignore cleanup failure before routing to login
        }
        router.replace("/login");
    }, [router]);

    const loadProfile = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setIsLoading(true);
        }

        try {
            const cached = await AuthStoarge.getUser();
            const normalizedCache = normalizeCachedUser(cached);
            if (normalizedCache) {
                setProfile((prev) => prev ?? normalizedCache);
            }
        } catch {
            // Ignore cache read issues and proceed to live fetch
        }

        const demoMode = await isDemoSession();
        if (demoMode) {
            setNeedsRelogin(true);
            setErrorMessage("Demo account active. Sign in with a live account to sync profile.");
            setPostsError(null);
            setBookmarksError(null);
            setRepostsError(null);
            setIsLoading(false);
            setRefreshing(false);
            return;
        }

        const [profileResult, postsResult, bookmarksResult, repostsResult] =
            await Promise.allSettled([
                fetchUserProfile(),
                fetchUserPosts(),
                fetchMyBookmarks(),
                fetchMyReposts(),
            ]);

        if (profileResult.status === "fulfilled") {
            setProfile(profileResult.value);
            setErrorMessage(null);
            setNeedsRelogin(false);
        } else {
            const reason = profileResult.reason;
            const isUnauthorized =
                reason instanceof GraphQLRequestError && reason.status === 401;
            setNeedsRelogin(isUnauthorized);
            const message =
                reason instanceof Error ? reason.message : "Failed to load profile";
            setErrorMessage(message);
        }

        if (postsResult.status === "fulfilled") {
            setPosts(postsResult.value);
            setPostsError(null);
        } else {
            const message =
                postsResult.reason instanceof Error
                    ? postsResult.reason.message
                    : "Failed to load posts";
            setPostsError(message);
        }

        if (bookmarksResult.status === "fulfilled") {
            setBookmarks(bookmarksResult.value);
            setBookmarksError(null);
        } else {
            const message =
                bookmarksResult.reason instanceof Error
                    ? bookmarksResult.reason.message
                    : "Failed to load bookmarks";
            setBookmarksError(message);
        }

        if (repostsResult.status === "fulfilled") {
            setReposts(repostsResult.value);
            setRepostsError(null);
        } else {
            const message =
                repostsResult.reason instanceof Error
                    ? repostsResult.reason.message
                    : "Failed to load reposts";
            setRepostsError(message);
        }

        setIsLoading(false);
        setRefreshing(false);
    }, []);

    const handleToggleBookmark = useCallback(
        async (targetPost: FeedPostSummary) => {
            const previousBookmarks = bookmarks;
            const previousPosts = posts;
            const exists = bookmarks.some((item) => item.post?.id === targetPost.id);

            setBookmarks((prev) =>
                exists
                    ? prev.filter((item) => item.post?.id !== targetPost.id)
                    : [{ id: `temp-${targetPost.id}`, post: targetPost }, ...prev]
            );
            setPosts((prev) =>
                prev.map((p) =>
                    p.id === targetPost.id
                        ? {
                              ...p,
                              analytics: {
                                  ...p.analytics,
                                  bookmarkCount: Math.max(
                                      0,
                                      (p.analytics?.bookmarkCount ?? 0) + (exists ? -1 : 1)
                                  ),
                              },
                          }
                        : p
                )
            );

            try {
                if (exists) {
                    await unbookmarkPost(targetPost.id);
                } else {
                    await bookmarkPost(targetPost.id);
                }
            } catch (error) {
                setBookmarks(previousBookmarks);
                setPosts(previousPosts);
                const msg =
                    error instanceof Error ? error.message : "Failed to update bookmark";
                Alert.alert("Bookmark Error", msg);
            }
        },
        [bookmarks, posts]
    );

    const handleToggleRepost = useCallback(
        async (targetPost: FeedPostSummary) => {
            const previousReposts = reposts;
            const previousPosts = posts;
            const exists = reposts.some((item) => item.post?.id === targetPost.id);

            setReposts((prev) =>
                exists
                    ? prev.filter((item) => item.post?.id !== targetPost.id)
                    : [
                          {
                              id: `temp-${targetPost.id}`,
                              createdAt: String(Date.now()),
                              post: targetPost,
                          },
                          ...prev,
                      ]
            );
            setPosts((prev) =>
                prev.map((p) =>
                    p.id === targetPost.id
                        ? {
                              ...p,
                              analytics: {
                                  ...p.analytics,
                                  respostCount: Math.max(
                                      0,
                                      (p.analytics?.respostCount ?? 0) + (exists ? -1 : 1)
                                  ),
                              },
                          }
                        : p
                )
            );

            try {
                if (exists) {
                    await unrepostPost(targetPost.id);
                } else {
                    await repostPost(targetPost.id);
                }
            } catch (error) {
                setReposts(previousReposts);
                setPosts(previousPosts);
                const msg =
                    error instanceof Error ? error.message : "Failed to update repost";
                Alert.alert("Repost Error", msg);
            }
        },
        [reposts, posts]
    );

    const hasMountedRef = useRef(false);

    useEffect(() => {
        void loadProfile(false);
        const unsubscribe = subscribeToPostsChanged(() => {
            void loadProfile(true);
        });
        return () => {
            unsubscribe();
        };
    }, [loadProfile]);

    useFocusEffect(
        useCallback(() => {
            if (!hasMountedRef.current) {
                hasMountedRef.current = true;
                return;
            }
            void loadProfile(true);
        }, [loadProfile])
    );

    const gradientColors: readonly [string, string, string, string, string] =
        currentTheme.backgroundColor === "#100f0f"
            ? [
                  "transparent",
                  "rgba(74, 74, 74, 0.4)",
                  "rgba(0,0,0,0.24)",
                  "rgba(17, 14, 14, 0.66)",
                  currentTheme.backgroundColor,
              ]
            : [
                  "transparent",
                  "rgba(255,255,255,0.15)",
                  "rgba(255,255,255,0.45)",
                  "rgba(255,255,255,0.75)",
                  currentTheme.backgroundColor,
              ];

    const displayName =
        [profile?.firstname, profile?.lastname].filter(Boolean).join(" ").trim() ||
        "User";
    const displayUsername = profile?.username
        ? `@${profile.username}`
        : "@username";
    const bannerSource =
        profile?.banner && profile.banner.trim().length > 0
            ? { uri: profile.banner.trim() }
            : require("../../../assets/images/banner.jpeg");

    if (isLoading && !profile) {
        return (
            <View
                style={[
                    UserProfileStyles.loadingContainer,
                    { backgroundColor: currentTheme.backgroundColor },
                ]}
            >
                <ActivityIndicator size="large" color="#60a5fa" />
            </View>
        );
    }

    return (
        <Animated.View
            style={[
                UserProfileStyles.Container,
                { backgroundColor: currentTheme.backgroundColor },
            ]}
        >
            <ScrollView
                style={UserProfileStyles.scrollView}
                contentContainerStyle={UserProfileStyles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => void loadProfile(true)}
                        tintColor="#60a5fa"
                    />
                }
            >
                <View style={UserProfileStyles.BannerContainer}>
                    <Image
                        source={bannerSource}
                        style={UserProfileStyles.BannerImage}
                        resizeMode="cover"
                    />
                    <LinearGradient
                        colors={gradientColors}
                        start={{ x: 0.5, y: 0.2 }}
                        end={{ x: 0.5, y: 1 }}
                        style={UserProfileStyles.gradient}
                    />
                    <View style={[UserProfileStyles.IconWrapper]}>
                        <UserIcon imageUrl={profile?.image_url} />
                    </View>
                </View>
                <View style={UserProfileStyles.ProfileDescripiton}>
                    <View style={UserProfileStyles.NameContainer}>
                        <Text
                            style={{
                                color: currentTheme.textColor,
                                width: "100%",
                                textAlign: "center",
                                fontSize: 20,
                                fontWeight: "bold",
                            }}
                        >
                            {displayName}
                        </Text>
                    </View>
                    <View>
                        <Text
                            style={{
                                color: currentTheme.secondaryFontColor,
                                width: "100%",
                                textAlign: "center",
                                fontSize: 15,
                            }}
                        >
                            {displayUsername}
                        </Text>
                    </View>

                    {errorMessage ? (
                        <View
                            style={[
                                UserProfileStyles.errorBanner,
                                {
                                    borderColor: currentTheme.borderColor,
                                    backgroundColor: currentTheme.SecondaryBackgroundColor,
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    UserProfileStyles.errorText,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                {errorMessage}
                            </Text>
                            <View style={UserProfileStyles.bannerActions}>
                                {needsRelogin ? (
                                    <Pressable
                                        onPress={() => void handleSignInRedirect()}
                                        style={UserProfileStyles.retryButton}
                                    >
                                        <Text style={UserProfileStyles.retryText}>Sign in</Text>
                                    </Pressable>
                                ) : null}
                                <Pressable
                                    onPress={() => void loadProfile(true)}
                                    style={[
                                        UserProfileStyles.retryButton,
                                        needsRelogin && UserProfileStyles.secondaryBannerButton,
                                    ]}
                                >
                                    <Text style={UserProfileStyles.retryText}>Retry</Text>
                                </Pressable>
                            </View>
                        </View>
                    ) : null}

                    <UserStats
                        postsCount={posts.length}
                        followersCount={profile?.followersCount}
                        followingCount={profile?.followingCount}
                        email={profile?.email}
                        phoneNumber={profile?.phone_number}
                        dob={profile?.DOB}
                        createdAt={profile?.createdAt}
                    />
                    <UserActive
                        posts={posts}
                        bookmarks={bookmarks}
                        reposts={reposts}
                        isLoading={
                            isLoading &&
                            posts.length === 0 &&
                            bookmarks.length === 0 &&
                            reposts.length === 0
                        }
                        postsError={postsError}
                        bookmarksError={bookmarksError}
                        repostsError={repostsError}
                        onToggleBookmark={(target) => void handleToggleBookmark(target)}
                        onToggleRepost={(target) => void handleToggleRepost(target)}
                    />
                </View>
            </ScrollView>
        </Animated.View>
    );
};

const UserProfileStyles = StyleSheet.create({
    gradient: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 120,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    Container: {
        backgroundColor: "#100f0f",
        flex: 1,
        width: "100%",
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingBottom: 80,
    },
    BannerContainer: {
        position: "relative",
        width: "100%",
        height: 200,
    },
    BannerImage: {
        width: "100%",
        height: "100%",
    },
    IconWrapper: {
        position: "absolute",
        bottom: -50,
        alignSelf: "center",
    },
    ProfileDescripiton: {
        padding: 10,
        marginTop: 50,
    },
    NameContainer: {
        width: "100%",
        maxHeight: 40,
    },
    errorBanner: {
        marginHorizontal: 20,
        marginTop: 14,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 14,
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    errorText: {
        flex: 1,
        fontSize: 12,
    },
    bannerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    retryButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        backgroundColor: "#0460FF",
    },
    secondaryBannerButton: {
        backgroundColor: "#334155",
    },
    retryText: {
        color: "#ffffff",
        fontSize: 12,
        fontWeight: "700",
    },
});
