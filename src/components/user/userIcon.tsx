import { Image, StyleSheet, View } from "react-native"

export const UserIcon = ({ imageUrl }: { imageUrl?: string }) => {
    const source =
        imageUrl && imageUrl.trim().length > 0
            ? { uri: imageUrl.trim() }
            : require("../../../assets/images/profile.png");

    return (
        <View style={UserIconStyles.IconView}>
            <View>
                <Image
                style={UserIconStyles.IconImage}
                source={source}
            />
            </View>
        </View>
    )
}

const UserIconStyles = StyleSheet.create({
    IconView: {
        height: 150,
        width: 150,
        borderWidth: 2,
        borderRadius: "100%",
        backgroundColor: "black",
        overflow: "hidden"
    },
    IconImage: {
        height: "100%",
        width: "100%"
    }
})