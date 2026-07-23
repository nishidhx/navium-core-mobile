import { StyleSheet, View } from "react-native"



export const ChatRenderer = () => {
    return <View style={[ChatRendererStyles.ChatRendererContainer]}></View>
}

const ChatRendererStyles = StyleSheet.create({
    ChatRendererContainer: {
        flex: 1,
        width: "100%",
        borderWidth: 1,
        borderColor: "red"
    }
})

