import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { ChatMessage, getMessagesForChat } from "@/data/data";
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import {
    FlatList,
    ListRenderItem,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from "react-native";
import { ChatBox } from "./chatbox";

export type ChatRendererProps = {
    messages?: ChatMessage[];
    chatId?: string;
    emptyMessage?: string;
    style?: StyleProp<ViewStyle>;
    contentContainerStyle?: StyleProp<ViewStyle>;
};

const getDayKey = (timestamp?: string) => {
    if (!timestamp) return "";
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) return timestamp;
    return `${parsed.getFullYear()}-${parsed.getMonth()}-${parsed.getDate()}`;
};

const formatDayLabel = (timestamp?: string) => {
    if (!timestamp) return "";
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) return timestamp;

    const now = new Date();
    const todayKey = getDayKey(now.toISOString());
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayKey = getDayKey(yesterday.toISOString());
    const targetKey = getDayKey(timestamp);

    if (targetKey === todayKey) return "Today";
    if (targetKey === yesterdayKey) return "Yesterday";

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: parsed.getFullYear() === now.getFullYear() ? undefined : "numeric",
    });
};

export const ChatRenderer = ({
    messages,
    chatId,
    emptyMessage = "No messages yet. Start the conversation!",
    style,
    contentContainerStyle,
}: ChatRendererProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const listRef = useRef<FlatList<ChatMessage>>(null);
    const resolvedMessages = useMemo(
        () => messages ?? getMessagesForChat(chatId),
        [messages, chatId]
    );
    const previousCountRef = useRef(resolvedMessages.length);
    const hasInitialScrolledRef = useRef(false);

    useEffect(() => {
        hasInitialScrolledRef.current = false;
        previousCountRef.current = resolvedMessages.length;
    }, [chatId]);

    useEffect(() => {
        if (resolvedMessages.length > previousCountRef.current) {
            requestAnimationFrame(() => {
                listRef.current?.scrollToEnd({ animated: true });
            });
        }
        previousCountRef.current = resolvedMessages.length;
    }, [resolvedMessages.length]);

    const handleContentSizeChange = useCallback(() => {
        if (!hasInitialScrolledRef.current && resolvedMessages.length > 0) {
            hasInitialScrolledRef.current = true;
            listRef.current?.scrollToEnd({ animated: false });
        }
    }, [resolvedMessages.length]);

    const renderMessageItem: ListRenderItem<ChatMessage> = useCallback(
        ({ item, index }) => {
            const prev = index > 0 ? resolvedMessages[index - 1] : undefined;
            const next =
                index < resolvedMessages.length - 1
                    ? resolvedMessages[index + 1]
                    : undefined;

            const currentDay = getDayKey(item.timestamp);
            const prevDay = prev ? getDayKey(prev.timestamp) : "";
            const nextDay = next ? getDayKey(next.timestamp) : "";
            const showDateSeparator = Boolean(currentDay) && currentDay !== prevDay;

            const sameAsPrev =
                Boolean(prev) &&
                !showDateSeparator &&
                prev?.sender === item.sender &&
                prev?.senderName === item.senderName;
            const sameAsNext =
                Boolean(next) &&
                currentDay === nextDay &&
                next?.sender === item.sender &&
                next?.senderName === item.senderName;

            return (
                <View>
                    {showDateSeparator ? (
                        <View style={ChatRendererStyles.dateSeparatorWrapper}>
                            <View
                                style={[
                                    ChatRendererStyles.dateSeparatorPill,
                                    {
                                        backgroundColor: currentTheme.SecondaryBackgroundColor,
                                        borderColor: currentTheme.borderColor,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        ChatRendererStyles.dateSeparatorText,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {formatDayLabel(item.timestamp)}
                                </Text>
                            </View>
                        </View>
                    ) : null}

                    <ChatBox
                        text={item.text}
                        sender={item.sender}
                        timestamp={item.timestamp}
                        senderName={item.senderName}
                        status={item.status}
                        isFirstInGroup={!sameAsPrev}
                        isLastInGroup={!sameAsNext}
                    />
                </View>
            );
        },
        [resolvedMessages, currentTheme]
    );

    return (
        <View style={[ChatRendererStyles.ChatRendererContainer, style]}>
            <FlatList
                ref={listRef}
                data={resolvedMessages}
                keyExtractor={(item) => item.id}
                renderItem={renderMessageItem}
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="interactive"
                keyboardShouldPersistTaps="handled"
                onContentSizeChange={handleContentSizeChange}
                contentContainerStyle={[
                    ChatRendererStyles.listContent,
                    resolvedMessages.length === 0 && ChatRendererStyles.emptyListContent,
                    contentContainerStyle,
                ]}
                ListEmptyComponent={
                    <View style={ChatRendererStyles.emptyContainer}>
                        <Text
                            style={[
                                ChatRendererStyles.emptyText,
                                { color: currentTheme.secondaryFontColor },
                            ]}
                        >
                            {emptyMessage}
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const ChatRendererStyles = StyleSheet.create({
    ChatRendererContainer: {
        flex: 1,
        width: "100%",
    },
    listContent: {
        flexGrow: 1,
        justifyContent: "flex-end",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    emptyListContent: {
        justifyContent: "center",
    },
    dateSeparatorWrapper: {
        alignItems: "center",
        marginVertical: 10,
    },
    dateSeparatorPill: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
    },
    dateSeparatorText: {
        fontSize: 12,
        fontWeight: "500",
    },
    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
    },
    emptyText: {
        fontSize: 14,
        textAlign: "center",
    },
});

