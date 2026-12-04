import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { ChatMessage } from "@/data/data";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useSyncExternalStore } from "react";
import { StyleSheet, Text, View } from "react-native";

export type ChatBoxProps = {
    text: string;
    sender?: ChatMessage["sender"];
    timestamp?: string;
    senderName?: string;
    status?: ChatMessage["status"];
    isFirstInGroup?: boolean;
    isLastInGroup?: boolean;
};

const formatMessageTime = (timestamp?: string) => {
    if (!timestamp) return "";
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) return timestamp;

    return parsed.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

export const ChatBox = ({
    text,
    sender = "other",
    timestamp,
    senderName,
    status,
    isFirstInGroup = true,
    isLastInGroup = true,
}: ChatBoxProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const isOwn = sender === "me";
    const formattedTime = formatMessageTime(timestamp);

    return (
        <View
            style={[
                ChatBoxStyles.row,
                isOwn ? ChatBoxStyles.ownRow : ChatBoxStyles.otherRow,
                !isLastInGroup && ChatBoxStyles.groupedRow,
            ]}
        >
            <View
                style={[
                    ChatBoxStyles.bubble,
                    isOwn
                        ? ChatBoxStyles.ownBubble
                        : [
                              ChatBoxStyles.otherBubble,
                              {
                                  backgroundColor: currentTheme.SecondaryBackgroundColor,
                                  borderColor: currentTheme.borderColor,
                              },
                          ],
                    isOwn && isLastInGroup && ChatBoxStyles.ownTail,
                    !isOwn && isLastInGroup && ChatBoxStyles.otherTail,
                ]}
            >
                {!isOwn && isFirstInGroup && senderName ? (
                    <Text style={ChatBoxStyles.senderName}>{senderName}</Text>
                ) : null}

                <Text
                    selectable
                    style={[
                        ChatBoxStyles.messageText,
                        { color: isOwn ? "#ffffff" : currentTheme.textColor },
                    ]}
                >
                    {text}
                </Text>

                {formattedTime || (isOwn && status) ? (
                    <View style={ChatBoxStyles.metaRow}>
                        {formattedTime ? (
                            <Text
                                style={[
                                    ChatBoxStyles.timestamp,
                                    {
                                        color: isOwn
                                            ? "rgba(255, 255, 255, 0.78)"
                                            : currentTheme.secondaryFontColor,
                                    },
                                ]}
                            >
                                {formattedTime}
                            </Text>
                        ) : null}

                        {isOwn && status ? (
                            <MaterialCommunityIcons
                                name={status === "sent" ? "check" : "check-all"}
                                size={14}
                                color={
                                    status === "read"
                                        ? "#93c5fd"
                                        : "rgba(255, 255, 255, 0.78)"
                                }
                            />
                        ) : null}
                    </View>
                ) : null}
            </View>
        </View>
    );
};

const ChatBoxStyles = StyleSheet.create({
    row: {
        width: "100%",
        flexDirection: "row",
        marginBottom: 10,
    },
    groupedRow: {
        marginBottom: 4,
    },
    ownRow: {
        justifyContent: "flex-end",
    },
    otherRow: {
        justifyContent: "flex-start",
    },
    bubble: {
        maxWidth: "78%",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 18,
    },
    ownBubble: {
        backgroundColor: "#2563eb",
    },
    otherBubble: {
        borderWidth: 1,
    },
    ownTail: {
        borderBottomRightRadius: 4,
    },
    otherTail: {
        borderBottomLeftRadius: 4,
    },
    senderName: {
        fontSize: 12,
        fontWeight: "600",
        color: "#60a5fa",
        marginBottom: 4,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 21,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 4,
        marginTop: 4,
    },
    timestamp: {
        fontSize: 11,
    },
});