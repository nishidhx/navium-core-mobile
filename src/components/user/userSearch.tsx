import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { chats, initialHomePosts } from "@/data/data";
import { BackArrow } from "@/icons/navIcons";
import {
    followUser,
    isDemoSession,
    SearchUserItem,
} from "@/services/profileService";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    useSyncExternalStore,
} from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    ListRenderItem,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export type UserSearchProps = {
    users?: SearchUserItem[];
    onSearch?: (query: string) => Promise<SearchUserItem[]>;
    onSelectUser?: (user: SearchUserItem) => void;
    onFollowToggle?: (user: SearchUserItem) => Promise<void> | void;
    placeholder?: string;
    autoFocus?: boolean;
    showHeader?: boolean;
};

const buildDefaultUsers = (): SearchUserItem[] => {
    const byKey = new Map<string, SearchUserItem>();

    for (const post of initialHomePosts) {
        const cleanHandle = post.authorHandle.replace(/^@/, "");
        const [firstname, ...rest] = post.authorName.split(/\s+/);
        byKey.set(cleanHandle.toLowerCase(), {
            id: post.id,
            username: cleanHandle,
            firstname,
            lastname: rest.join(" "),
            name: post.authorName,
            image_url: post.authorAvatar,
            bio: post.title,
            isFollowing: Boolean(post.isFollowing),
        });
    }

    for (const chat of chats) {
        const title = (chat.title ?? "").trim();
        if (!title) continue;
        const username = title.toLowerCase().replace(/[^a-z0-9]+/g, "");
        if (!byKey.has(username)) {
            const [firstname, ...rest] = title.split(/\s+/);
            byKey.set(username, {
                id: chat.id,
                username,
                firstname,
                lastname: rest.join(" "),
                name: title,
                image_url: chat.image,
                bio: chat.lastMessage,
                isFollowing: false,
            });
        }
    }

    return Array.from(byKey.values());
};

const getUserDisplayName = (user: SearchUserItem): string => {
    const combined = [user.firstname, user.lastname].filter(Boolean).join(" ").trim();
    return combined || user.name || user.username;
};

const filterUsersLocally = (list: SearchUserItem[], rawQuery: string): SearchUserItem[] => {
    const q = rawQuery.trim().toLowerCase().replace(/^@/, "");
    if (!q) return list;

    return list.filter((user) => {
        const displayName = getUserDisplayName(user).toLowerCase();
        const username = user.username.toLowerCase();
        const bio = (user.bio ?? "").toLowerCase();
        return (
            displayName.includes(q) ||
            username.includes(q) ||
            bio.includes(q)
        );
    });
};

export const UserSearch = ({
    users,
    onSearch,
    onSelectUser,
    onFollowToggle,
    placeholder = "Search users by name or @username",
    autoFocus = false,
    showHeader = false,
}: UserSearchProps) => {
    const router = useRouter();
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );

    const baseUsers = useMemo(() => users ?? buildDefaultUsers(), [users]);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchUserItem[]>(baseUsers);
    const [followingIds, setFollowingIds] = useState<Set<string>>(
        () => new Set(baseUsers.filter((u) => u.isFollowing).map((u) => u.id))
    );
    const [pendingFollowIds, setPendingFollowIds] = useState<Set<string>>(new Set());
    const [isSearching, setIsSearching] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (!onSearch) {
            setResults(filterUsersLocally(baseUsers, query));
        }
    }, [baseUsers, query, onSearch]);

    useEffect(() => {
        if (!onSearch) return;

        let active = true;
        const trimmed = query.trim();

        if (!trimmed) {
            setResults(baseUsers);
            setIsSearching(false);
            setErrorMessage(null);
            return;
        }

        setIsSearching(true);
        const timer = setTimeout(async () => {
            try {
                const fetched = await onSearch(trimmed);
                if (!active) return;
                setResults(fetched);
                setErrorMessage(null);
            } catch (error) {
                if (!active) return;
                const msg =
                    error instanceof Error ? error.message : "Failed to search users";
                setErrorMessage(msg);
            } finally {
                if (active) setIsSearching(false);
            }
        }, 250);

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [query, onSearch, baseUsers]);

    const openUserChat = useCallback(
        (user: SearchUserItem) => {
            if (onSelectUser) {
                onSelectUser(user);
                return;
            }
            const displayName = getUserDisplayName(user);
            router.push({
                pathname: "/chat/[id]",
                params: {
                    id: displayName,
                    image: user.image_url ?? "",
                },
            });
        },
        [onSelectUser, router]
    );

    const handleFollow = useCallback(
        async (user: SearchUserItem) => {
            if (pendingFollowIds.has(user.id)) return;

            const currentlyFollowing = followingIds.has(user.id);
            setFollowingIds((prev) => {
                const next = new Set(prev);
                if (currentlyFollowing) {
                    next.delete(user.id);
                } else {
                    next.add(user.id);
                }
                return next;
            });

            setPendingFollowIds((prev) => new Set(prev).add(user.id));

            try {
                if (onFollowToggle) {
                    await onFollowToggle(user);
                } else if (!currentlyFollowing && !(await isDemoSession())) {
                    await followUser(user.id);
                }
            } catch (error) {
                setFollowingIds((prev) => {
                    const next = new Set(prev);
                    if (currentlyFollowing) {
                        next.add(user.id);
                    } else {
                        next.delete(user.id);
                    }
                    return next;
                });
                const msg =
                    error instanceof Error ? error.message : "Failed to follow user";
                Alert.alert("Follow Error", msg);
            } finally {
                setPendingFollowIds((prev) => {
                    const next = new Set(prev);
                    next.delete(user.id);
                    return next;
                });
            }
        },
        [followingIds, pendingFollowIds, onFollowToggle]
    );

    const renderUserRow: ListRenderItem<SearchUserItem> = useCallback(
        ({ item }) => {
            const displayName = getUserDisplayName(item);
            const isFollowing = followingIds.has(item.id);
            const isBusy = pendingFollowIds.has(item.id);
            const avatarSource =
                item.image_url && item.image_url.trim().length > 0
                    ? { uri: item.image_url.trim() }
                    : require("../../../assets/images/profile.png");

            return (
                <Pressable
                    onPress={() => openUserChat(item)}
                    style={[
                        styles.userCard,
                        {
                            backgroundColor: currentTheme.SecondaryBackgroundColor,
                            borderColor: currentTheme.borderColor,
                        },
                    ]}
                >
                    <Image source={avatarSource} style={styles.avatar} />

                    <View style={styles.userInfo}>
                        <Text
                            numberOfLines={1}
                            style={[styles.displayName, { color: currentTheme.textColor }]}
                        >
                            {displayName}
                        </Text>
                        <Text
                            numberOfLines={1}
                            style={[
                                styles.username,
                                { color: currentTheme.secondaryFontColor },
                            ]}
                        >
                            @{item.username}
                        </Text>
                        {item.bio ? (
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.bio,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                {item.bio}
                            </Text>
                        ) : null}
                    </View>

                    <View style={styles.actions}>
                        <Pressable
                            onPress={() => void handleFollow(item)}
                            disabled={isBusy}
                            style={[
                                styles.followButton,
                                isFollowing
                                    ? {
                                          backgroundColor: "transparent",
                                          borderColor: currentTheme.borderColor,
                                      }
                                    : styles.followButtonActive,
                            ]}
                        >
                            {isBusy ? (
                                <ActivityIndicator
                                    size="small"
                                    color={isFollowing ? currentTheme.textColor : "#ffffff"}
                                />
                            ) : (
                                <Text
                                    style={[
                                        styles.followText,
                                        {
                                            color: isFollowing
                                                ? currentTheme.textColor
                                                : "#ffffff",
                                        },
                                    ]}
                                >
                                    {isFollowing ? "Following" : "Follow"}
                                </Text>
                            )}
                        </Pressable>

                        <Pressable
                            onPress={() => openUserChat(item)}
                            accessibilityLabel={`Message ${displayName}`}
                            style={[
                                styles.chatButton,
                                { borderColor: currentTheme.borderColor },
                            ]}
                        >
                            <Ionicons
                                name="paper-plane-outline"
                                size={16}
                                color={currentTheme.textColor}
                            />
                        </Pressable>
                    </View>
                </Pressable>
            );
        },
        [
            currentTheme,
            followingIds,
            pendingFollowIds,
            openUserChat,
            handleFollow,
        ]
    );

    return (
        <View style={styles.container}>
            {showHeader ? (
                <View style={styles.header}>
                    <Pressable onPress={() => router.back()} style={styles.backButton}>
                        <BackArrow color="#60a5fa" size={18} />
                        <Text style={styles.backText}>Back</Text>
                    </Pressable>
                    <Text style={[styles.headerTitle, { color: currentTheme.textColor }]}>
                        Search Users
                    </Text>
                    <View style={styles.headerSpacer} />
                </View>
            ) : null}

            <View
                style={[
                    styles.searchBar,
                    {
                        backgroundColor: currentTheme.SecondaryBackgroundColor,
                        borderColor: currentTheme.borderColor,
                    },
                ]}
            >
                <Ionicons
                    name="search"
                    size={18}
                    color={currentTheme.secondaryFontColor}
                />
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder={placeholder}
                    placeholderTextColor={currentTheme.secondaryFontColor}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoFocus={autoFocus}
                    returnKeyType="search"
                    style={[styles.searchInput, { color: currentTheme.textColor }]}
                />
                {isSearching ? (
                    <ActivityIndicator size="small" color="#60a5fa" />
                ) : query.length > 0 ? (
                    <Pressable
                        onPress={() => setQuery("")}
                        accessibilityLabel="Clear search"
                    >
                        <Ionicons
                            name="close-circle"
                            size={18}
                            color={currentTheme.secondaryFontColor}
                        />
                    </Pressable>
                ) : null}
            </View>

            <View style={styles.sectionHeader}>
                <Text
                    style={[
                        styles.sectionTitle,
                        { color: currentTheme.secondaryFontColor },
                    ]}
                >
                    {query.trim()
                        ? `Results (${results.length})`
                        : "Suggested people"}
                </Text>
            </View>

            {errorMessage ? (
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
                        Search failed
                    </Text>
                    <Text
                        style={[
                            styles.emptySubtitle,
                            { color: currentTheme.secondaryFontColor },
                        ]}
                    >
                        {errorMessage}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    renderItem={renderUserRow}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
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
                            <Ionicons
                                name="people-outline"
                                size={28}
                                color={currentTheme.secondaryFontColor}
                            />
                            <Text
                                style={[styles.emptyTitle, { color: currentTheme.textColor }]}
                            >
                                No users found
                            </Text>
                            <Text
                                style={[
                                    styles.emptySubtitle,
                                    { color: currentTheme.secondaryFontColor },
                                ]}
                            >
                                Try searching another name or @username.
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
    },
    header: {
        paddingHorizontal: 16,
        paddingBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    backButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        minWidth: 64,
    },
    backText: {
        color: "#60a5fa",
        fontSize: 15,
        fontWeight: "600",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    headerSpacer: {
        minWidth: 64,
    },
    searchBar: {
        marginHorizontal: 16,
        marginBottom: 12,
        paddingHorizontal: 14,
        height: 46,
        borderRadius: 16,
        borderWidth: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 8,
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.6,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 32,
        gap: 10,
    },
    userCard: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        gap: 12,
    },
    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
    },
    userInfo: {
        flex: 1,
        minWidth: 0,
        gap: 2,
    },
    displayName: {
        fontSize: 15,
        fontWeight: "700",
    },
    username: {
        fontSize: 13,
    },
    bio: {
        fontSize: 12,
        marginTop: 1,
    },
    actions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    followButton: {
        minWidth: 76,
        height: 32,
        paddingHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    followButtonActive: {
        backgroundColor: "#0460FF",
        borderColor: "#0460FF",
    },
    followText: {
        fontSize: 12,
        fontWeight: "700",
    },
    chatButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    emptyCard: {
        marginTop: 8,
        padding: 24,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: "center",
        gap: 6,
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: "700",
    },
    emptySubtitle: {
        fontSize: 13,
        textAlign: "center",
    },
});
