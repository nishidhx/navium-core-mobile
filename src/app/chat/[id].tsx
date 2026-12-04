import { ChatRenderer } from "@/components/chat/chatsRenderer";
import { Container } from "@/components/screen/container";
import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { ChatMessage, getMessagesForChat } from "@/data/data";
import { BackArrow, Information } from "@/icons/navIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function ChatDetailScreen() {
  const router = useRouter();
  const { id, image } = useLocalSearchParams<{ id?: string; image?: string }>();
  const chatId = typeof id === "string" ? id : undefined;
  const currentTheme = useSyncExternalStore(subscribeToTheme, getCurrentThemeObject, getCurrentThemeObject);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => getMessagesForChat(chatId));
  const imageUrl = typeof image === "string" ? image : undefined;
  const avatarSource = imageUrl ? { uri: imageUrl } : require("../../../assets/images/profile.png");

  useEffect(() => {
    setMessages(getMessagesForChat(chatId));
  }, [chatId]);

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: trimmed,
        sender: "me",
        timestamp: new Date().toISOString(),
        status: "sent",
      },
    ]);
    setMessage("");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <Container style={styles.container}>



        <View style={styles.titleContainer}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <BackArrow color={"#60a5fa"} size={18} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <View style={[styles.titleWrapper, {
            backgroundColor: currentTheme.SecondaryBackgroundColor,
            borderColor: currentTheme.borderColor,
          }]}>
            <View style={[styles.imageWrapper]}>
              <Image source={avatarSource} style={[styles.profileImage, { borderWidth: 1, borderColor: currentTheme.borderColor }]} />
            </View>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[
                styles.title,
                {
                  borderColor: currentTheme.borderColor,
                  color: currentTheme.textColor
                },
              ]}
            >
              {id ?? "details"}
            </Text>
          </View>

          <Pressable
            style={[
              styles.subtitle,
              {
                backgroundColor: currentTheme.SecondaryBackgroundColor,
                borderColor: currentTheme.borderColor,
              },
            ]}
          >
            <Information color={currentTheme.textColor} size={22} />
          </Pressable>
        </View>

        <ChatRenderer messages={messages} chatId={chatId} />

        <View style={styles.composer}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type a message"
            placeholderTextColor={currentTheme.secondaryFontColor ?? "#94a3b8"}
            style={[
              styles.input,
              {
                backgroundColor: currentTheme.SecondaryBackgroundColor,
                borderColor: currentTheme.borderColor,
                color: currentTheme.textColor,
              },
            ]}
            multiline
          />
          <Pressable onPress={handleSend} style={styles.sendButton}>
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </Container>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingBottom: 100,
  },
  backButton: {
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  backText: {
    color: "#60a5fa",
    fontSize: 15,
    fontWeight: "600",
  },
  imageWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  profileImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  titleContainer: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  titleWrapper: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 50,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 14,
  },

  title: {
    flexShrink: 1,
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    flexShrink: 0,
    height: 52,
    width: 52,
    borderWidth: 1,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  composer: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  sendButton: {
    height: 46,
    paddingHorizontal: 16,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#60a5fa",
  },
  sendText: {
    color: "#fff",
    fontWeight: "600",
  },
});
