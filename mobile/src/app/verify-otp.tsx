import React, { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { OtpInput } from "react-native-otp-entry";
import { authClient } from "@/lib/auth/auth-client";
import { ArrowLeft, Coffee } from "lucide-react-native";

export default function VerifyOTP() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const handleVerifyOTP = async (otp: string) => {
    setIsVerifying(true);
    setError(null);

    const result = await authClient.signIn.emailOtp({
      email: email.trim(),
      otp,
    });

    setIsVerifying(false);

    if (result.error) {
      setError(result.error.message || "Invalid verification code");
    }
  };

  const handleResendOTP = async () => {
    setError(null);
    const result = await authClient.emailOtp.sendVerificationOtp({
      email: email.trim(),
      type: "sign-in",
    });

    if (result.error) {
      setError(result.error.message || "Failed to resend code");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      <View className="flex-1 px-6 pt-8">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-900 items-center justify-center mb-8 active:opacity-50"
        >
          <ArrowLeft size={20} color="#6b7280" />
        </Pressable>

        <View className="items-center mb-12">
          <View className="w-20 h-20 rounded-3xl bg-amber-500 items-center justify-center mb-6">
            <Coffee size={40} color="white" />
          </View>
          <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Check your email
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400 text-center px-4">
            We sent a 6-digit code to{"\n"}
            <Text className="font-semibold text-gray-700 dark:text-gray-300">{email}</Text>
          </Text>
        </View>

        <View className="mb-6">
          <OtpInput
            numberOfDigits={6}
            onFilled={handleVerifyOTP}
            type="numeric"
            disabled={isVerifying}
            theme={{
              containerStyle: { gap: 8 },
              pinCodeContainerStyle: {
                borderColor: '#e5e7eb',
                borderWidth: 2,
                borderRadius: 16,
                width: 52,
                height: 56,
                backgroundColor: '#f9fafb',
              },
              focusedPinCodeContainerStyle: {
                borderColor: '#f59e0b',
                backgroundColor: '#fffbeb',
              },
              pinCodeTextStyle: {
                color: '#111827',
                fontSize: 24,
                fontWeight: '600',
              },
            }}
          />
        </View>

        {error ? (
          <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 mb-6">
            <Text className="text-sm text-red-800 dark:text-red-200 text-center">{error}</Text>
          </View>
        ) : null}

        {isVerifying ? (
          <Text className="text-sm text-gray-500 dark:text-gray-400 text-center mb-8">
            Verifying...
          </Text>
        ) : null}

        <View className="items-center">
          <Text className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Didn't receive the code?
          </Text>
          <Pressable onPress={handleResendOTP} className="active:opacity-50">
            <Text className="text-amber-600 dark:text-amber-500 font-semibold text-sm">
              Resend Code
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
