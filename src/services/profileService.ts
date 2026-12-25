import { AuthStoarge } from "@/lib/authStorage";
import { Platform } from "react-native";

const GRAPHQL_ENDPOINT = "https://api.aurenith.space/api/v1/graphql";

const GET_USER_QUERY =
    "query { getUser { id username email firstname lastname phone_number DOB banner image_url followersCount followingCount createdAt } }";

const GET_USER_POSTS_QUERY =
    "query { getUserPost { id description type user { id username firstname lastname } media { id url type } likes { id } reposts { id } comments { id content } analytics { likeCount commentCount respostCount shareCount bookmarkCount viewCount } } }";

const GET_MY_BOOKMARKS_QUERY =
    "query { getMyBookmarks { id post { id description type media { id url type } user { id username } } } }";

const GET_MY_REPOSTS_QUERY =
    "query { getMyReposts { id createdAt post { id description type media { id url type } user { id username } } } }";

const BOOKMARK_POST_MUTATION =
    "mutation BookmarkPost($postId: ID!) { bookmarkPost(postId: $postId) }";

const UNBOOKMARK_POST_MUTATION =
    "mutation UnbookmarkPost($postId: ID!) { unbookmarkPost(postId: $postId) }";

const REPOST_POST_MUTATION =
    "mutation RepostPost($postId: ID!) { repostPost(postId: $postId) }";

const UNREPOST_POST_MUTATION =
    "mutation UnrepostPost($postId: ID!) { unrepostPost(postId: $postId) }";

const CREATE_TEXT_POST_MUTATION =
    "mutation CreatePost($description: String!, $type: PostType!) { createPost(description: $description, type: $type) { id description type user { id username } } }";

const CREATE_MEDIA_POST_MUTATION =
    "mutation CreatePost($description: String!, $type: PostType!, $media: [CreatePostMediaInput!]) { createPost(description: $description, type: $type, media: $media) { id description type media { id url type } } }";

const FOLLOW_USER_MUTATION =
    "mutation FollowUser($userId: ID!) { followUser(userId: $userId) }";

export type UserProfileData = {
    id: string;
    username: string;
    email: string;
    firstname: string;
    lastname: string;
    phone_number: string;
    DOB: string;
    banner: string;
    image_url: string;
    followersCount: number;
    followingCount: number;
    createdAt: string;
};

export type UserPostMedia = {
    id: string;
    url: string;
    type: string;
};

export type UserPostAnalytics = {
    likeCount: number;
    commentCount: number;
    respostCount: number;
    shareCount: number;
    bookmarkCount: number;
    viewCount: number;
};

export type UserPost = {
    id: string;
    description: string;
    type: string;
    user: {
        id: string;
        username: string;
        firstname: string;
        lastname: string;
    };
    media: UserPostMedia[];
    likes: Array<{ id: string }>;
    reposts: Array<{ id: string }>;
    comments: Array<{ id: string; content: string }>;
    analytics: UserPostAnalytics;
};

export type FeedPostSummary = {
    id: string;
    description: string;
    type: string;
    media: UserPostMedia[];
    user: {
        id: string;
        username: string;
    };
};

export type BookmarkedPostItem = {
    id: string;
    post: FeedPostSummary;
};

export type RepostedPostItem = {
    id: string;
    createdAt: string;
    post: FeedPostSummary;
};

export type PostTypeEnum = "TEXT" | "IMAGE" | "VIDEO" | "MIXED";

export type CreatePostMediaInput = {
    url: string;
    type: "IMAGE" | "VIDEO";
};

export type CreatedPostResponse = {
    id: string;
    description: string;
    type: PostTypeEnum | string;
    user?: {
        id: string;
        username: string;
    };
    media?: UserPostMedia[];
};

export type SearchUserItem = {
    id: string;
    username: string;
    firstname?: string;
    lastname?: string;
    name?: string;
    image_url?: string;
    bio?: string;
    isFollowing?: boolean;
};

type GraphQLResponse<TData> = {
    result?: {
        data?: TData;
        errors?: Array<{ message?: string }>;
    };
    data?: TData;
    errors?: Array<{ message?: string }>;
};

const DEMO_TOKENS = new Set([
    "test_token_demo_12345",
    "demo_signup_token_12345",
]);

export class GraphQLRequestError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "GraphQLRequestError";
        this.status = status;
    }
}

export const isDemoSession = async (): Promise<boolean> => {
    const [token, cookieToken] = await Promise.all([
        AuthStoarge.getAccessToken(),
        AuthStoarge.getCookieToken(),
    ]);
    if (cookieToken) return false;
    return Boolean(token && DEMO_TOKENS.has(token));
};

export const formatProfileEpochDate = (value?: string): string => {
    if (!value) return "";
    const trimmed = value.trim();
    if (!trimmed) return "";

    const parsed = /^\d+$/.test(trimmed)
        ? new Date(Number(trimmed))
        : new Date(trimmed);

    if (Number.isNaN(parsed.getTime())) return trimmed;

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

export const formatCompactCount = (count?: number): string => {
    const safeCount = typeof count === "number" && !Number.isNaN(count) ? count : 0;
    if (safeCount >= 1_000_000) {
        return `${(safeCount / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (safeCount >= 1_000) {
        return `${(safeCount / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
    }
    return String(safeCount);
};

const executeGraphQLQuery = async <TData>(
    query: string,
    variables?: Record<string, unknown>
): Promise<TData> => {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
    };

    const [token, cookieToken] = await Promise.all([
        AuthStoarge.getAccessToken(),
        AuthStoarge.getCookieToken(),
    ]);

    if (token && !DEMO_TOKENS.has(token)) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (cookieToken && Platform.OS !== "web") {
        headers.Cookie = `plt_tk=${cookieToken}`;
    }

    const response = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify(variables ? { query, variables } : { query }),
    });

    if (!response.ok) {
        throw new GraphQLRequestError(
            response.status === 401
                ? "Session expired or not signed in (401)"
                : `GraphQL request failed (${response.status})`,
            response.status
        );
    }

    const payload = (await response.json()) as GraphQLResponse<TData>;
    const errors = payload.result?.errors ?? payload.errors;
    if (errors && errors.length > 0) {
        throw new GraphQLRequestError(errors[0]?.message || "GraphQL request failed");
    }

    const data = payload.result?.data ?? payload.data;
    if (!data) {
        throw new GraphQLRequestError("No data returned by server");
    }

    return data;
};

export const fetchUserProfile = async (): Promise<UserProfileData> => {
    const data = await executeGraphQLQuery<{ getUser?: UserProfileData | null }>(
        GET_USER_QUERY
    );

    if (!data.getUser) {
        throw new Error("User profile was not returned by the server");
    }

    await AuthStoarge.saveUser(JSON.stringify(data.getUser));
    return data.getUser;
};

export const fetchUserPosts = async (): Promise<UserPost[]> => {
    const data = await executeGraphQLQuery<{ getUserPost?: UserPost[] | null }>(
        GET_USER_POSTS_QUERY
    );

    return Array.isArray(data.getUserPost) ? data.getUserPost : [];
};

export const fetchMyBookmarks = async (): Promise<BookmarkedPostItem[]> => {
    const data = await executeGraphQLQuery<{
        getMyBookmarks?: BookmarkedPostItem[] | null;
    }>(GET_MY_BOOKMARKS_QUERY);

    return Array.isArray(data.getMyBookmarks) ? data.getMyBookmarks : [];
};

export const fetchMyReposts = async (): Promise<RepostedPostItem[]> => {
    const data = await executeGraphQLQuery<{
        getMyReposts?: RepostedPostItem[] | null;
    }>(GET_MY_REPOSTS_QUERY);

    return Array.isArray(data.getMyReposts) ? data.getMyReposts : [];
};

export const bookmarkPost = async (postId: string): Promise<boolean> => {
    const data = await executeGraphQLQuery<{ bookmarkPost?: boolean }>(
        BOOKMARK_POST_MUTATION,
        { postId }
    );
    return Boolean(data.bookmarkPost ?? true);
};

export const unbookmarkPost = async (postId: string): Promise<boolean> => {
    const data = await executeGraphQLQuery<{ unbookmarkPost?: boolean }>(
        UNBOOKMARK_POST_MUTATION,
        { postId }
    );
    return Boolean(data.unbookmarkPost ?? true);
};

export const repostPost = async (postId: string): Promise<boolean> => {
    const data = await executeGraphQLQuery<{ repostPost?: boolean }>(
        REPOST_POST_MUTATION,
        { postId }
    );
    return Boolean(data.repostPost ?? true);
};

export const unrepostPost = async (postId: string): Promise<boolean> => {
    const data = await executeGraphQLQuery<{ unrepostPost?: boolean }>(
        UNREPOST_POST_MUTATION,
        { postId }
    );
    return Boolean(data.unrepostPost ?? true);
};

const postChangeListeners = new Set<() => void>();

export const subscribeToPostsChanged = (listener: () => void) => {
    postChangeListeners.add(listener);
    return () => {
        postChangeListeners.delete(listener);
    };
};

export const notifyPostsChanged = () => {
    postChangeListeners.forEach((listener) => listener());
};

export const createPost = async ({
    description,
    media,
}: {
    description: string;
    media?: CreatePostMediaInput[];
}): Promise<CreatedPostResponse> => {
    const hasMedia = Array.isArray(media) && media.length > 0;

    if (!hasMedia) {
        const data = await executeGraphQLQuery<{
            createPost?: CreatedPostResponse | null;
        }>(CREATE_TEXT_POST_MUTATION, {
            description,
            type: "TEXT",
        });

        if (!data.createPost) {
            throw new GraphQLRequestError("Post was not returned by server");
        }

        notifyPostsChanged();
        return data.createPost;
    }

    const hasImage = media.some((item) => item.type === "IMAGE");
    const hasVideo = media.some((item) => item.type === "VIDEO");
    const postType: PostTypeEnum =
        hasImage && hasVideo ? "MIXED" : hasVideo ? "VIDEO" : "IMAGE";

    const data = await executeGraphQLQuery<{
        createPost?: CreatedPostResponse | null;
    }>(CREATE_MEDIA_POST_MUTATION, {
        description,
        type: postType,
        media,
    });

    if (!data.createPost) {
        throw new GraphQLRequestError("Post was not returned by server");
    }

    notifyPostsChanged();
    return data.createPost;
};

export const followUser = async (userId: string): Promise<boolean> => {
    const data = await executeGraphQLQuery<{ followUser?: boolean }>(
        FOLLOW_USER_MUTATION,
        { userId }
    );
    return Boolean(data.followUser ?? true);
};
