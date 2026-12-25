import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { formatCompactCount, formatProfileEpochDate } from "@/services/profileService";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSyncExternalStore } from "react";
import { StyleSheet, Text, View } from "react-native";

export type UserStatsProps = {
    postsCount?: number;
    followersCount?: number;
    followingCount?: number;
    email?: string;
    phoneNumber?: string;
    dob?: string;
    createdAt?: string;
};

export const UserStats = ({
    postsCount = 6,
    followersCount = 0,
    followingCount = 0,
    email,
    phoneNumber,
    dob,
    createdAt,
}: UserStatsProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );

    const stats = [
        { value: formatCompactCount(postsCount), label: "Post" },
        { value: formatCompactCount(followersCount), label: "Followers" },
        { value: formatCompactCount(followingCount), label: "Following" },
    ];

    const formattedDob = formatProfileEpochDate(dob);
    const formattedCreatedAt = formatProfileEpochDate(createdAt);

    const detailRows = [
        email ? { icon: "mail-outline" as const, label: "Email", value: email } : null,
        phoneNumber
            ? { icon: "call-outline" as const, label: "Phone", value: phoneNumber }
            : null,
        formattedDob
            ? { icon: "gift-outline" as const, label: "Date of Birth", value: formattedDob }
            : null,
        formattedCreatedAt
            ? {
                  icon: "calendar-outline" as const,
                  label: "Joined",
                  value: formattedCreatedAt,
              }
            : null,
    ].filter((row): row is NonNullable<typeof row> => row !== null);

    return (
        <View style={UserStatsStyles.UserStatsContainer}>
            <View
                style={[
                    UserStatsStyles.UserStatsCountContainer,
                    {
                        borderColor: currentTheme.borderColor,
                        backgroundColor: currentTheme.SecondaryBackgroundColor,
                    },
                ]}
            >
                {stats.map((item) => (
                    <View style={UserStatsStyles.StatItem} key={item.label}>
                        <Text
                            style={[
                                UserStatsStyles.StatValue,
                                { color: currentTheme.textColor },
                            ]}
                        >
                            {item.value}
                        </Text>
                        <Text style={UserStatsStyles.StatLabel}>{item.label}</Text>
                    </View>
                ))}
            </View>

            {detailRows.length > 0 ? (
                <View
                    style={[
                        UserStatsStyles.DetailsCard,
                        {
                            borderColor: currentTheme.borderColor,
                            backgroundColor: currentTheme.SecondaryBackgroundColor,
                        },
                    ]}
                >
                    {detailRows.map((row, index) => (
                        <View
                            key={row.label}
                            style={[
                                UserStatsStyles.DetailRow,
                                index < detailRows.length - 1 && {
                                    borderBottomWidth: 1,
                                    borderBottomColor: currentTheme.borderBottomColor,
                                },
                            ]}
                        >
                            <View style={UserStatsStyles.DetailLabelGroup}>
                                <Ionicons
                                    name={row.icon}
                                    size={16}
                                    color="#60a5fa"
                                />
                                <Text
                                    style={[
                                        UserStatsStyles.DetailLabel,
                                        { color: currentTheme.secondaryFontColor },
                                    ]}
                                >
                                    {row.label}
                                </Text>
                            </View>
                            <Text
                                numberOfLines={1}
                                style={[
                                    UserStatsStyles.DetailValue,
                                    { color: currentTheme.textColor },
                                ]}
                            >
                                {row.value}
                            </Text>
                        </View>
                    ))}
                </View>
            ) : null}
        </View>
    );
};

const UserStatsStyles = StyleSheet.create({
    UserStatsContainer: {
        paddingHorizontal: 20,
        paddingVertical: 14,
        width: "100%",
        gap: 12,
    },
    UserStatsCountContainer: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "center",
        paddingVertical: 12,
        borderWidth: 1,
        borderRadius: 20,
        borderColor: "#eadde317",
        backgroundColor: "#eadde30a",
    },
    StatItem: {
        flex: 1,
        alignItems: "center",
        minWidth: 0,
        paddingHorizontal: 4,
    },
    StatValue: {
        color: "white",
        fontSize: 18,
        fontWeight: "700",
        textAlign: "center",
    },
    StatLabel: {
        color: "grey",
        fontSize: 12,
        marginTop: 4,
        textAlign: "center",
        includeFontPadding: false,
    },
    DetailsCard: {
        width: "100%",
        borderWidth: 1,
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 4,
    },
    DetailRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 11,
        gap: 12,
    },
    DetailLabelGroup: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    DetailLabel: {
        fontSize: 13,
        fontWeight: "500",
    },
    DetailValue: {
        flexShrink: 1,
        fontSize: 13,
        fontWeight: "600",
        textAlign: "right",
    },
});