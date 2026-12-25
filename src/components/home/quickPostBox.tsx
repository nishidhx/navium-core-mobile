import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { HomePostTag, PostMedia } from "@/data/data";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as ExpoImage } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState, useSyncExternalStore } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const POST_TAGS: HomePostTag[] = ["Update", "Tech", "Design", "Life"];
const MAX_MEDIA_ITEMS = 4;

export type QuickPostBoxProps = {
    avatarUrl?: string;
    onPublish: (payload: {
        title: string;
        body: string;
        tag: HomePostTag;
        media?: PostMedia[];
    }) => Promise<void> | void;
    onCancel?: () => void;
};

export const QuickPostBox = ({
    avatarUrl,
    onPublish,
    onCancel,
}: QuickPostBoxProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [selectedTag, setSelectedTag] = useState<HomePostTag>("Update");
    const [media, setMedia] = useState<PostMedia[]>([]);
    const [isPickingMedia, setIsPickingMedia] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const canSubmit =
        !isSubmitting &&
        (body.trim().length > 0 || title.trim().length > 0 || media.length > 0);

    const appendAssets = (assets: ImagePicker.ImagePickerAsset[]) => {
        const mapped: PostMedia[] = assets.map((asset) => ({
            uri: asset.uri,
            type: asset.type === "video" ? "video" : "image",
            width: asset.width,
            height: asset.height,
        }));

        setMedia((prev) => {
            const existingUris = new Set(prev.map((item) => item.uri));
            const uniqueNew = mapped.filter((item) => !existingUris.has(item.uri));
            return [...prev, ...uniqueNew].slice(0, MAX_MEDIA_ITEMS);
        });
    };

    const handlePickFromLibrary = async () => {
        if (isPickingMedia || media.length >= MAX_MEDIA_ITEMS) return;
        setIsPickingMedia(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images", "videos"],
                allowsMultipleSelection: true,
                selectionLimit: MAX_MEDIA_ITEMS - media.length,
                quality: 0.85,
            });

            if (!result.canceled && result.assets.length > 0) {
                appendAssets(result.assets);
            }
        } catch (error) {
            console.error("Failed to pick media:", error);
            Alert.alert("Media Error", "Could not open your photo library.");
        } finally {
            setIsPickingMedia(false);
        }
    };

    const handleCaptureFromCamera = async () => {
        if (isPickingMedia || media.length >= MAX_MEDIA_ITEMS) return;
        setIsPickingMedia(true);
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                Alert.alert(
                    "Camera Permission Required",
                    "Please allow camera access in your device settings to capture media."
                );
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ["images", "videos"],
                quality: 0.85,
            });

            if (!result.canceled && result.assets.length > 0) {
                appendAssets(result.assets);
            }
        } catch (error) {
            console.error("Failed to capture media:", error);
            Alert.alert("Camera Error", "Could not open the camera.");
        } finally {
            setIsPickingMedia(false);
        }
    };

    const handleRemoveMedia = (uri: string) => {
        setMedia((prev) => prev.filter((item) => item.uri !== uri));
    };

    const handleSubmit = async () => {
        const trimmedBody = body.trim();
        const trimmedTitle = title.trim();
        if (isSubmitting || (!trimmedBody && !trimmedTitle && media.length === 0)) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onPublish({
                title: trimmedTitle || (media.length > 0 ? "Shared media" : "Quick update"),
                body: trimmedBody,
                tag: selectedTag,
                media: media.length > 0 ? media : undefined,
            });
            setTitle("");
            setBody("");
            setSelectedTag("Update");
            setMedia([]);
        } catch (error) {
            const msg = error instanceof Error ? error.message : "Failed to publish post.";
            Alert.alert("Post Error", msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const avatarSource =
        avatarUrl && avatarUrl.trim().length > 0
            ? { uri: avatarUrl.trim() }
            : require("../../../assets/images/profile.png");

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: currentTheme.SecondaryBackgroundColor,
                    borderColor: currentTheme.borderColor,
                },
            ]}
        >
            <View style={styles.topRow}>
                <Image
                    source={avatarSource}
                    style={styles.avatar}
                />
                <View style={styles.inputsColumn}>
                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Headline (optional)"
                        placeholderTextColor={currentTheme.secondaryFontColor}
                        style={[styles.titleInput, { color: currentTheme.textColor }]}
                    />
                    <TextInput
                        value={body}
                        onChangeText={setBody}
                        placeholder="Share what you're building or thinking..."
                        placeholderTextColor={currentTheme.secondaryFontColor}
                        multiline
                        style={[styles.bodyInput, { color: currentTheme.textColor }]}
                    />
                </View>
            </View>

            {media.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.mediaPreviewList}
                >
                    {media.map((item) => (
                        <View
                            key={item.uri}
                            style={[
                                styles.mediaPreviewItem,
                                { borderColor: currentTheme.borderColor },
                            ]}
                        >
                            <ExpoImage
                                source={{ uri: item.uri }}
                                style={styles.mediaPreviewImage}
                                contentFit="cover"
                            />
                            {item.type === "video" ? (
                                <View style={styles.videoBadge}>
                                    <Ionicons name="videocam" size={12} color="#ffffff" />
                                </View>
                            ) : null}
                            <Pressable
                                onPress={() => handleRemoveMedia(item.uri)}
                                accessibilityLabel="Remove attachment"
                                style={styles.removeMediaButton}
                            >
                                <Ionicons name="close" size={14} color="#ffffff" />
                            </Pressable>
                        </View>
                    ))}
                </ScrollView>
            ) : null}

            <View style={[styles.mediaActionsRow, { borderTopColor: currentTheme.borderColor }]}>
                <Pressable
                    onPress={handlePickFromLibrary}
                    disabled={isPickingMedia || media.length >= MAX_MEDIA_ITEMS}
                    style={[
                        styles.mediaButton,
                        { borderColor: currentTheme.borderColor },
                        media.length >= MAX_MEDIA_ITEMS && styles.mediaButtonDisabled,
                    ]}
                >
                    <Ionicons name="image-outline" size={17} color="#60a5fa" />
                    <Text style={[styles.mediaButtonText, { color: currentTheme.textColor }]}>
                        Photo / Video
                    </Text>
                </Pressable>

                <Pressable
                    onPress={handleCaptureFromCamera}
                    disabled={isPickingMedia || media.length >= MAX_MEDIA_ITEMS}
                    style={[
                        styles.mediaButton,
                        { borderColor: currentTheme.borderColor },
                        media.length >= MAX_MEDIA_ITEMS && styles.mediaButtonDisabled,
                    ]}
                >
                    <Ionicons name="camera-outline" size={17} color="#60a5fa" />
                    <Text style={[styles.mediaButtonText, { color: currentTheme.textColor }]}>
                        Camera
                    </Text>
                </Pressable>

                {media.length > 0 ? (
                    <Text style={[styles.mediaCountText, { color: currentTheme.secondaryFontColor }]}>
                        {media.length}/{MAX_MEDIA_ITEMS}
                    </Text>
                ) : null}
            </View>

            <View style={styles.footer}>
                <View style={styles.tagRow}>
                    {POST_TAGS.map((tag) => {
                        const active = tag === selectedTag;
                        return (
                            <Pressable
                                key={tag}
                                onPress={() => setSelectedTag(tag)}
                                style={[
                                    styles.tagChip,
                                    {
                                        borderColor: active ? "#60a5fa" : currentTheme.borderColor,
                                        backgroundColor: active
                                            ? "rgba(96, 165, 250, 0.16)"
                                            : "transparent",
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.tagText,
                                        {
                                            color: active
                                                ? "#60a5fa"
                                                : currentTheme.secondaryFontColor,
                                        },
                                    ]}
                                >
                                    {tag}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                <View style={styles.buttonRow}>
                    {onCancel ? (
                        <Pressable
                            onPress={onCancel}
                            disabled={isSubmitting}
                            style={styles.cancelButton}
                        >
                            <Text style={[styles.cancelText, { color: currentTheme.secondaryFontColor }]}>
                                Cancel
                            </Text>
                        </Pressable>
                    ) : null}
                    <Pressable
                        onPress={() => void handleSubmit()}
                        disabled={!canSubmit}
                        style={[
                            styles.postButton,
                            !canSubmit && styles.postButtonDisabled,
                        ]}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color="#ffffff" />
                        ) : (
                            <Text style={styles.postButtonText}>Post</Text>
                        )}
                    </Pressable>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginBottom: 14,
        padding: 14,
        borderRadius: 18,
        borderWidth: 1,
        gap: 12,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    inputsColumn: {
        flex: 1,
        gap: 4,
    },
    titleInput: {
        fontSize: 15,
        fontWeight: "700",
        paddingVertical: 2,
    },
    bodyInput: {
        fontSize: 14,
        lineHeight: 20,
        minHeight: 44,
        maxHeight: 110,
        textAlignVertical: "top",
    },
    mediaPreviewList: {
        gap: 10,
        paddingVertical: 2,
    },
    mediaPreviewItem: {
        width: 96,
        height: 96,
        borderRadius: 14,
        borderWidth: 1,
        overflow: "hidden",
        position: "relative",
        backgroundColor: "#111827",
    },
    mediaPreviewImage: {
        width: "100%",
        height: "100%",
    },
    videoBadge: {
        position: "absolute",
        left: 6,
        bottom: 6,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "rgba(0, 0, 0, 0.72)",
        alignItems: "center",
        justifyContent: "center",
    },
    removeMediaButton: {
        position: "absolute",
        top: 6,
        right: 6,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "rgba(0, 0, 0, 0.72)",
        alignItems: "center",
        justifyContent: "center",
    },
    mediaActionsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingTop: 10,
        borderTopWidth: 1,
    },
    mediaButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 11,
        paddingVertical: 7,
        borderRadius: 14,
        borderWidth: 1,
    },
    mediaButtonDisabled: {
        opacity: 0.45,
    },
    mediaButtonText: {
        fontSize: 12,
        fontWeight: "600",
    },
    mediaCountText: {
        marginLeft: "auto",
        fontSize: 12,
        fontWeight: "600",
    },
    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8,
    },
    tagRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    tagChip: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        borderWidth: 1,
    },
    tagText: {
        fontSize: 11,
        fontWeight: "600",
    },
    buttonRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    cancelButton: {
        paddingHorizontal: 10,
        paddingVertical: 7,
    },
    cancelText: {
        fontSize: 13,
        fontWeight: "600",
    },
    postButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 18,
        backgroundColor: "#0460FF",
    },
    postButtonDisabled: {
        opacity: 0.45,
    },
    postButtonText: {
        color: "#ffffff",
        fontSize: 13,
        fontWeight: "700",
    },
});
