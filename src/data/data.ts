import { ChatItem } from "@/components/chat/ChatSort";
import { FormatDate } from "@/lib/formatDate";


const chatsContents: ChatItem[] = []
export type ChatMessage = {
    id: string;
    text: string;
    sender: "me" | "other";
    timestamp: string;
    senderName?: string;
    status?: "sent" | "delivered" | "read";
};

export const defaultChatMessages: ChatMessage[] = []

const chatMessagesByTitle: Record<string, ChatMessage[]> = {}

export const getMessagesForChat = (chatKey?: string): ChatMessage[] => {
    if (!chatKey) return defaultChatMessages;

    if (chatMessagesByTitle[chatKey]) {
        return chatMessagesByTitle[chatKey];
    }

    const matchedChat = chatsContents.find(
        (chat) => chat.title === chatKey || chat.id === chatKey
    );

    if (matchedChat) {
        return [
            {
                id: `${matchedChat.id}-1`,
                text: `Started conversation with ${matchedChat.title ?? "contact"}.`,
                sender: "other",
                timestamp: matchedChat.lastMessageAt ?? "2026-07-21T09:00:00Z",
            },
            {
                id: `${matchedChat.id}-2`,
                text: "Sounds good, keep me posted!",
                sender: "me",
                timestamp: matchedChat.lastMessageAt ?? "2026-07-21T09:05:00Z",
                status: "read",
            },
            ...(matchedChat.lastMessage
                ? [
                    {
                        id: `${matchedChat.id}-3`,
                        text: matchedChat.lastMessage,
                        sender: "other" as const,
                        timestamp: matchedChat.lastMessageAt ?? "2026-07-21T09:15:00Z",
                    },
                ]
                : []),
        ];
    }

    return defaultChatMessages;
};

export const chats = chatsContents.map((chat) => {
    return { ...chat, date: FormatDate(chat.lastMessageAt || '') }
});

export type HomeFeedFilter = "All" | "Following" | "Popular" | "Saved";

export type HomePostTag = "Update" | "Tech" | "Design" | "Life";

export type PostMedia = {
    uri: string;
    type: "image" | "video";
    width?: number;
    height?: number;
};

export type HomePost = {
    id: string;
    authorName: string;
    authorHandle: string;
    authorAvatar?: string;
    title: string;
    body: string;
    tag: HomePostTag;
    media?: PostMedia[];
    createdAt: string;
    isFollowing?: boolean;
    likes: number;
    reposts: number;
    comments: number;
    bookmarks: number;
    liked?: boolean;
    reposted?: boolean;
    bookmarked?: boolean;
};

export const initialHomePosts: HomePost[] = []