import React, { useState } from "react";
import { Text, TextInput, View, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { authClient } from "@/lib/auth/auth-client";
import { Coffee } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function SignIn() {
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSendOTP = async () => {
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await authClient.emailOtp.sendVerificationOtp({
      email: email.trim(),
      type: "sign-in",
    });

    setIsLoading(false);

    if (result.error) {
      setError(result.error.message || "Failed to send verification code");
    } else {
      router.push({ pathname: "/verify-otp", params: { email: email.trim() } });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 px-6 pt-20">
          <View className="items-center mb-12">
            <View className="w-20 h-20 rounded-3xl bg-amber-500 items-center justify-center mb-6">
              <Coffee size={40} color="white" />
            </View>
            <Text className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Virtual Coffee
            </Text>
            <Text className="text-base text-gray-500 dark:text-gray-400 text-center">
              Connect with professionals over virtual coffee
            </Text>
          </View>

          <View className="space-y-6">
            <View>
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </Text>
              <TextInput
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                }}
                placeholder="you@example.com"
                placeholderTextColor="#9ca3af"
                className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white text-base"
                editable={!isLoading}
              />
            </View>

            {error ? (
              <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
                <Text className="text-sm text-red-800 dark:text-red-200">{error}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSendOTP}
              disabled={isLoading}
              className="w-full rounded-2xl overflow-hidden active:opacity-80"
            >
              <LinearGradient
                colors={['#f59e0b', '#d97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ paddingVertical: 16, alignItems: 'center' }}
              >
                <Text className="text-white text-base font-semibold">
                  {isLoading ? "Sending code..." : "Continue with Email"}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          <View className="mt-8">
            <Text className="text-xs text-gray-400 dark:text-gray-600 text-center leading-5">
              We'll send you a verification code to sign in.{"\n"}
              No password needed.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
