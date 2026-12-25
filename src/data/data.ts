import { ChatItem } from "@/components/chat/ChatSort";
import { FormatDate } from "@/lib/formatDate";


const chatsContents: ChatItem[] = [
    {
        id: "1",
        title: "Navya",
        image: "https://res.cloudinary.com/ddyqtrozr/image/upload/v1796415038/navya_wiswzn.png",
        lastMessage: "Hey, are we still meeting today?",
        lastMessageAt: "2026-07-21T09:15:00Z",
        unreadCount: 2,
    },
    {
        id: "2",
        title: "Design Team",
        image: "https://randomuser.me/api/portraits/women/12.jpg",
        lastMessage: "The new mockups are ready for review.",
        lastMessageAt: "2026-07-21T08:42:00Z",
        unreadCount: 0,
    },
    {
        id: "3",
        title: "Sarah Parker",
        image: "https://randomuser.me/api/portraits/women/23.jpg",
        lastMessage: "Thanks! I'll send it over soon.",
        lastMessageAt: "2026-07-20T22:10:00Z",
        unreadCount: 5,
    },
    {
        id: "4",
        title: "Project Navium",
        image: "https://randomuser.me/api/portraits/men/34.jpg",
        lastMessage: "Deployment completed successfully.",
        lastMessageAt: "2026-07-20T18:30:00Z",
        unreadCount: 1,
    },
    {
        id: "5",
        title: "Family",
        image: "https://randomuser.me/api/portraits/women/45.jpg",
        lastMessage: "Dinner is at 8 PM tonight.",
        lastMessageAt: "2026-07-20T17:05:00Z",
        unreadCount: 0,
    },
    {
        id: "6",
        title: "Emma Watson",
        image: "https://randomuser.me/api/portraits/women/56.jpg",
        lastMessage: "Call me when you're free.",
        lastMessageAt: "2026-07-20T14:25:00Z",
        unreadCount: 8,
    },
    {
        id: "7",
        title: "Weekend Trip",
        image: "https://randomuser.me/api/portraits/men/67.jpg",
        lastMessage: "I've booked the hotel!",
        lastMessageAt: "2026-07-20T12:40:00Z",
        unreadCount: 3,
    },
    {
        id: "8",
        title: "Michael Lee",
        image: "https://randomuser.me/api/portraits/men/78.jpg",
        lastMessage: "See you tomorrow 👋",
        lastMessageAt: "2026-07-20T11:55:00Z",
        unreadCount: 0,
    },
    {
        id: "9",
        title: "Developers",
        image: "https://randomuser.me/api/portraits/women/19.jpg",
        lastMessage: "PR #42 has been merged.",
        lastMessageAt: "2026-07-20T10:20:00Z",
        unreadCount: 12,
    },
    {
        id: "10",
        title: "Coffee Buddies",
        image: "https://randomuser.me/api/portraits/men/80.jpg",
        lastMessage: "Who's up for coffee later?",
        lastMessageAt: "2026-07-19T20:15:00Z",
        unreadCount: 4,
    },
    {
        id: "11",
        title: "Olivia Brown",
        image: "https://randomuser.me/api/portraits/women/31.jpg",
        lastMessage: "Happy birthday! 🎉",
        lastMessageAt: "2026-07-19T16:50:00Z",
        unreadCount: 0,
    },
    {
        id: "12",
        title: "Gaming Squad",
        image: "https://randomuser.me/api/portraits/men/42.jpg",
        lastMessage: "Let's play at 9 PM.",
        lastMessageAt: "2026-07-19T13:12:00Z",
        unreadCount: 6,
    },
    {
        id: "13",
        title: "David Miller",
        image: "https://randomuser.me/api/portraits/men/53.jpg",
        lastMessage: "Received the documents, thanks.",
        lastMessageAt: "2026-07-19T09:35:00Z",
        unreadCount: 1,
    },
    {
        id: "14",
        title: "Office Updates",
        image: "https://randomuser.me/api/portraits/women/64.jpg",
        lastMessage: "The meeting has been rescheduled.",
        lastMessageAt: "2026-07-18T21:45:00Z",
        unreadCount: 0,
    },
    {
        id: "15",
        title: "Travel Plans",
        image: "https://randomuser.me/api/portraits/men/75.jpg",
        lastMessage: "Don't forget your passport!",
        lastMessageAt: "2026-07-18T18:10:00Z",
        unreadCount: 9,
    },
]

export type ChatMessage = {
    id: string;
    text: string;
    sender: "me" | "other";
    timestamp: string;
    senderName?: string;
    status?: "sent" | "delivered" | "read";
};

export const defaultChatMessages: ChatMessage[] = [
    {
        id: "default-1",
        text: "Hey there! Welcome to the chat.",
        sender: "other",
        timestamp: "2026-07-21T09:00:00Z",
    },
    {
        id: "default-2",
        text: "Thanks! Just checking in on the updates.",
        sender: "me",
        timestamp: "2026-07-21T09:05:00Z",
        status: "read",
    },
    {
        id: "default-3",
        text: "Everything is on track. Let me know if you need anything.",
        sender: "other",
        timestamp: "2026-07-21T09:10:00Z",
    },
];

const chatMessagesByTitle: Record<string, ChatMessage[]> = {
    "Navya": [
        {
            id: "alex-1",
            text: "Hey! How is the sprint going so far?",
            sender: "other",
            timestamp: "2026-10-05T08:50:00Z",
        },
        {
            id: "alex-1",
            text: "Hey! How is the sprint going so far?",
            sender: "other",
            timestamp: "2026-12-05T08:50:00Z",
        },
        {
            id: "alex-2",
            text: "Pretty good! Wrapping up the chat UI today.",
            sender: "me",
            timestamp: "2026-12-05T09:02:00Z",
            status: "read",
        },
        {
            id: "alex-3",
            text: "M pdhne jaa rhi hb",
            sender: "other",
            timestamp: "2026-12-05T09:08:00Z",
        },
        {
            id: "alex-4",
            text: "ab*",
            sender: "other",
            timestamp: "2026-12-05T09:15:00Z",
        },
    ],
    "Design Team": [
        {
            id: "design-1",
            text: "We updated the spacing tokens for the message bubbles.",
            sender: "other",
            senderName: "Maya",
            timestamp: "2026-07-21T08:20:00Z",
        },
        {
            id: "design-2",
            text: "Got it, pulling the latest Figma specs now.",
            sender: "me",
            timestamp: "2026-07-21T08:30:00Z",
            status: "read",
        },
        {
            id: "design-3",
            text: "The new mockups are ready for review.",
            sender: "other",
            senderName: "Liam",
            timestamp: "2026-07-21T08:42:00Z",
        },
    ],
};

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

export const initialHomePosts: HomePost[] = [
    {
        id: "post-1",
        authorName: "Alex Johnson",
        authorHandle: "@alexj",
        authorAvatar: "https://randomuser.me/api/portraits/men/11.jpg",
        title: "Shipped the new real-time chat renderer",
        body: "Chronological date grouping and adaptive message bubbles feel super snappy on both light and dark themes now.",
        tag: "Tech",
        createdAt: "25m ago",
        isFollowing: true,
        likes: 64,
        reposts: 12,
        comments: 9,
        bookmarks: 18,
        liked: false,
        reposted: false,
        bookmarked: true,
    },
    {
        id: "post-2",
        authorName: "Design Team",
        authorHandle: "@naviumdesign",
        authorAvatar: "https://randomuser.me/api/portraits/women/12.jpg",
        title: "Minimal header pills & spacing polish",
        body: "Tightened the chat header pill so avatars and names stay balanced without crowding action buttons on smaller screens.",
        tag: "Design",
        createdAt: "2h ago",
        isFollowing: true,
        likes: 112,
        reposts: 27,
        comments: 15,
        bookmarks: 41,
        liked: true,
        reposted: false,
        bookmarked: false,
    },
    {
        id: "post-3",
        authorName: "Sarah Parker",
        authorHandle: "@sarahp",
        authorAvatar: "https://randomuser.me/api/portraits/women/23.jpg",
        title: "Coffee & late-night sprint notes",
        body: "Keeping UI components modular makes iterating on mobile screens twice as fast. Drop your favorite Expo tips below!",
        tag: "Life",
        createdAt: "4h ago",
        isFollowing: true,
        likes: 48,
        reposts: 5,
        comments: 11,
        bookmarks: 9,
    },
    {
        id: "post-4",
        authorName: "Developers",
        authorHandle: "@naviumdevs",
        authorAvatar: "https://randomuser.me/api/portraits/women/19.jpg",
        title: "Expo SDK 57 upgrade checklist",
        body: "React 19, React Native 0.86, and typed routes are running cleanly across the entire client workspace.",
        tag: "Update",
        createdAt: "7h ago",
        isFollowing: false,
        likes: 145,
        reposts: 39,
        comments: 22,
        bookmarks: 57,
    },
    {
        id: "post-5",
        authorName: "Michael Lee",
        authorHandle: "@mlee",
        authorAvatar: "https://randomuser.me/api/portraits/men/78.jpg",
        title: "Weekend meetup & coffee run",
        body: "Anyone around downtown tomorrow morning? Thinking of grabbing espresso before diving into weekend side projects.",
        tag: "Life",
        createdAt: "1d ago",
        isFollowing: false,
        likes: 33,
        reposts: 3,
        comments: 7,
        bookmarks: 4,
    },
];
