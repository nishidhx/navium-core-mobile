"use client"

import { LoaderIcon } from "@/icons/mainIcons"
import { AuthStoarge } from "@/lib/authStorage"
import { LinearGradient } from "expo-linear-gradient"
import { useRouter } from "expo-router"
import { useEffect, useState } from "react"
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native"

const DEMO_SIGNUP_TOKEN = "demo_signup_token_12345"

const formatDobInput = (raw: string): string => {
    const digits = raw.replace(/\D/g, "").slice(0, 8)
    if (digits.length <= 2) return digits
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

const isValidDob = (value: string): boolean => {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim())
    if (!match) return false

    const day = Number(match[1])
    const month = Number(match[2])
    const year = Number(match[3])
    const currentYear = new Date().getFullYear()

    if (year < 1900 || year > currentYear || month < 1 || month > 12 || day < 1) {
        return false
    }

    const parsed = new Date(year, month - 1, day)
    if (
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        return false
    }

    return parsed <= new Date()
}

export const Signup = () => {
    const router = useRouter()
    const [fullName, setFullName] = useState("")
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [phoneNumber, setPhoneNumber] = useState("")
    const [dob, setDob] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isCheckingAuth, setIsCheckingAuth] = useState(true)

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = await AuthStoarge.getAccessToken()
                if (token) {
                    router.replace("/accounts/(tabs)/profile")
                } else {
                    setIsCheckingAuth(false)
                }
            } catch (error) {
                console.error("Auth check error:", error)
                setIsCheckingAuth(false)
            }
        }

        checkAuth()
    }, [router])

    if (isCheckingAuth) {
        return (
            <View style={styles.container}>
                <LoaderIcon color="#FFFFFF" size={40} />
            </View>
        )
    }

    const validateForm = (): string | null => {
        if (!fullName.trim()) return "Please enter your full name."
        if (!username.trim()) return "Please choose a username."
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
            return "Please enter a valid email address."
        }
        const normalizedPhone = phoneNumber.replace(/[\s()-]/g, "")
        if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
            return "Please enter a valid phone number."
        }
        if (!isValidDob(dob)) {
            return "Please enter a valid date of birth (DD/MM/YYYY)."
        }
        if (password.length < 6) {
            return "Password must be at least 6 characters."
        }
        if (password !== confirmPassword) {
            return "Passwords do not match."
        }
        return null
    }

    const completeDemoSignup = async () => {
        const cleanName = fullName.trim() || "Navium User"
        const cleanUsername = username.trim().replace(/^@/, "") || "naviumuser"
        const cleanEmail = email.trim() || "newuser@navium.com"
        const cleanPhone = phoneNumber.trim() || "+15550192834"
        const cleanDob = dob.trim() || "01/01/2000"

        await AuthStoarge.saveUser(
            JSON.stringify({
                name: cleanName,
                username: cleanUsername,
                email: cleanEmail,
                phoneNumber: cleanPhone,
                dob: cleanDob,
            })
        )
        await AuthStoarge.setAccessToken(DEMO_SIGNUP_TOKEN)
        router.replace("/accounts/(tabs)/profile")
    }

    const handleUserSignup = async () => {
        const validationError = validateForm()
        if (validationError) {
            setErrorMessage(validationError)
            return
        }

        setErrorMessage(null)
        setIsLoading(true)

        try {
            const response = await fetch("https://api.aurenith.space/api/v1/register_plt", {
                method: "POST",
                body: JSON.stringify({
                    firstname: fullName.split(' ')[0],
                    lastname: fullName.split(' ')[1],
                    username: username.trim().replace(/^@/, ""),
                    email: email.trim().toLowerCase(),
                    phone_number: phoneNumber.trim(),
                    DOB: dob.trim(),
                    password,
                }),
                headers: {
                    "Content-Type": "application/json",
                    accept: "application/json",
                },
            })

            if (!response.ok) {
                setErrorMessage(`Signup failed (${response.status}). Please try again.`)
                setIsLoading(false)
                return
            }

            const data = await response.json()
            const authToken =
                data.token ?? data.accessToken ?? data.refreshToken ?? data.crsf

            await AuthStoarge.saveUser(
                JSON.stringify({
                    name: fullName.trim(),
                    username: username.trim().replace(/^@/, ""),
                    email: email.trim().toLowerCase(),
                    phoneNumber: phoneNumber.trim(),
                    dob: dob.trim(),
                })
            )

            if (authToken) {
                await AuthStoarge.setAccessToken(authToken)
                setIsLoading(false)
                router.replace("/accounts/(tabs)/profile")
                return
            }

            setIsLoading(false)
            router.replace("/login")
        } catch (error) {
            console.error("Signup error:", error)
            setErrorMessage("Could not connect to server. You can also try Demo Signup below.")
            setIsLoading(false)
        }
    }

    const handleDemoFillAndSubmit = async () => {
        setErrorMessage(null)
        setIsLoading(true)
        try {
            await completeDemoSignup()
        } catch (error) {
            console.error("Demo signup error:", error)
            setErrorMessage("Failed to create demo account.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <LinearGradient
                colors={["#03217A", "#0460FF", "#FFFFFF"]}
                style={styles.background}
                locations={[0, 0.3, 0.85]}
            />

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.eyebrow}>Get started</Text>
                    <Text style={styles.title}>Create your account</Text>
                    <Text style={styles.subtitle}>
                        Join Navium to connect, share updates, and message your circles.
                    </Text>
                </View>

                <View style={styles.card}>
                    <TextInput
                        style={styles.input}
                        value={fullName}
                        onChangeText={setFullName}
                        placeholder="Full name"
                        placeholderTextColor="#7B8AAE"
                        autoCapitalize="words"
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={username}
                        onChangeText={setUsername}
                        placeholder="Username (e.g. xnishidh)"
                        placeholderTextColor="#7B8AAE"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email address"
                        placeholderTextColor="#7B8AAE"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        placeholder="Phone number (e.g. +1 555 019 2834)"
                        placeholderTextColor="#7B8AAE"
                        keyboardType="phone-pad"
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={dob}
                        onChangeText={(value) => setDob(formatDobInput(value))}
                        placeholder="Date of birth (DD/MM/YYYY)"
                        placeholderTextColor="#7B8AAE"
                        keyboardType="number-pad"
                        maxLength={10}
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Password (min 6 characters)"
                        placeholderTextColor="#7B8AAE"
                        secureTextEntry
                        editable={!isLoading}
                    />

                    <TextInput
                        style={styles.input}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Confirm password"
                        placeholderTextColor="#7B8AAE"
                        secureTextEntry
                        editable={!isLoading}
                    />

                    {errorMessage ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{errorMessage}</Text>
                        </View>
                    ) : null}

                    <Pressable
                        style={[styles.primaryButton, isLoading && styles.primaryButtonDisabled]}
                        onPress={handleUserSignup}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <LoaderIcon color="#FFFFFF" size={20} />
                        ) : (
                            <Text style={styles.primaryButtonText}>Create account</Text>
                        )}
                    </Pressable>

                    <Pressable
                        onPress={() => router.replace("/login")}
                        disabled={isLoading}
                    >
                        <Text
                            style={[
                                styles.secondaryLink,
                                isLoading && styles.secondaryLinkDisabled,
                            ]}
                        >
                            Already have an account? Log in
                        </Text>
                    </Pressable>

                    <Pressable onPress={() => router.back()} disabled={isLoading}>
                        <Text
                            style={[
                                styles.secondaryLink,
                                isLoading && styles.secondaryLinkDisabled,
                            ]}
                        >
                            Back to home
                        </Text>
                    </Pressable>

                    <Pressable onPress={handleDemoFillAndSubmit} disabled={isLoading}>
                        <Text style={[styles.testLink, isLoading && styles.testLinkDisabled]}>
                            Continue with Demo Account
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "#07142b",
    },
    background: {
        height: "100%",
        width: "100%",
        position: "absolute",
    },
    content: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 48,
    },
    header: {
        marginBottom: 24,
        gap: 8,
    },
    eyebrow: {
        color: "#EAF2FF",
        fontSize: 14,
        fontWeight: "600",
        letterSpacing: 1.2,
        textTransform: "uppercase",
    },
    title: {
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "700",
    },
    subtitle: {
        color: "#EAF2FF",
        fontSize: 15,
        lineHeight: 22,
        maxWidth: 320,
    },
    card: {
        backgroundColor: "rgba(255, 255, 255, 0)",
        borderRadius: 24,
        gap: 12,
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOpacity: 0.15,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 8 },
            },
            android: {
                elevation: 0,
            },
        }),
    },
    input: {
        borderWidth: 1,
        borderColor: "#D7E2F5",
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: "#07142B",
        backgroundColor: "#F8FAFF",
    },
    errorBox: {
        backgroundColor: "rgba(220, 38, 38, 0.12)",
        borderWidth: 1,
        borderColor: "rgba(220, 38, 38, 0.35)",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    errorText: {
        color: "#B91C1C",
        fontSize: 13,
        fontWeight: "600",
    },
    primaryButton: {
        marginTop: 6,
        backgroundColor: "#000000",
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    secondaryLink: {
        textAlign: "center",
        color: "#1E4FD2",
        fontSize: 14,
        fontWeight: "600",
        marginTop: 4,
    },
    primaryButtonDisabled: {
        opacity: 0.7,
    },
    secondaryLinkDisabled: {
        opacity: 0.5,
    },
    testLink: {
        textAlign: "center",
        color: "#166534",
        fontSize: 13,
        fontWeight: "600",
        marginTop: 6,
        fontStyle: "italic",
    },
    testLinkDisabled: {
        opacity: 0.5,
    },
})
