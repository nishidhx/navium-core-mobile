import { getCurrentThemeObject, subscribeToTheme } from "@/constants/theme";
import { HomeFeedFilter } from "@/data/data";
import { useSyncExternalStore } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const FILTERS: HomeFeedFilter[] = ["All", "Following", "Popular", "Saved"];

export type FeedFilterBarProps = {
    activeFilter: HomeFeedFilter;
    onSelectFilter: (filter: HomeFeedFilter) => void;
    savedCount?: number;
};

export const FeedFilterBar = ({
    activeFilter,
    onSelectFilter,
    savedCount = 0,
}: FeedFilterBarProps) => {
    const currentTheme = useSyncExternalStore(
        subscribeToTheme,
        getCurrentThemeObject,
        getCurrentThemeObject
    );

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {FILTERS.map((filter) => {
                const isActive = filter === activeFilter;
                const label =
                    filter === "Saved" && savedCount > 0
                        ? `${filter} (${savedCount})`
                        : filter;

                return (
                    <Pressable
                        key={filter}
                        onPress={() => onSelectFilter(filter)}
                        style={[
                            styles.pill,
                            isActive
                                ? styles.pillActive
                                : {
                                      backgroundColor: currentTheme.SecondaryBackgroundColor,
                                      borderColor: currentTheme.borderColor,
                                  },
                        ]}
                    >
                        <Text
                            style={[
                                styles.pillText,
                                {
                                    color: isActive ? "#ffffff" : currentTheme.textColor,
                                },
                                isActive && styles.pillTextActive,
                            ]}
                        >
                            {label}
                        </Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 8,
    },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "transparent",
    },
    pillActive: {
        backgroundColor: "#0460FF",
        borderColor: "#0460FF",
    },
    pillText: {
        fontSize: 13,
        fontWeight: "600",
    },
    pillTextActive: {
        fontWeight: "700",
    },
});
