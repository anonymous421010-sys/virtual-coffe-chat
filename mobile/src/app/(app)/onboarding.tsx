import React, { useState } from "react";
import { Text, TextInput, View, Pressable, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useUpdateProfile, useUpdateRole } from "@/lib/api/hooks";
import { Coffee, Loader2 } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
] as const;

const ROLES = [
  { value: "participant", label: "Participant", description: "Join coffee sessions" },
  { value: "host", label: "Host", description: "Host and join sessions" },
] as const;

export default function Onboarding() {
  const [step, setStep] = useState<number>(1);
  const [role, setRole] = useState<"participant" | "host">("participant");
  const [name, setName] = useState<string>("");
  const [field, setField] = useState<string>("");
  const [experience, setExperience] = useState<"beginner" | "intermediate" | "advanced" | "expert">("intermediate");
  const [bio, setBio] = useState<string>("");
  const [linkedInUrl, setLinkedInUrl] = useState<string>("");
  const [expertise, setExpertise] = useState<string>("");

  const updateProfile = useUpdateProfile();
  const updateRole = useUpdateRole();

  const handleContinue = () => {
    if (step === 1 && role) {
      setStep(2);
    } else if (step === 2 && name && field) {
      setStep(3);
    }
  };

  const handleComplete = async () => {
    try {
      // Update role first
      await updateRole.mutateAsync(role);

      // Then update profile
      const profileData: any = {
        name,
        field,
        experience,
        bio: bio || undefined,
        linkedInUrl: linkedInUrl || undefined,
      };

      // Add expertise for hosts
      if (role === "host" && expertise) {
        profileData.expertise = expertise;
      }

      await updateProfile.mutateAsync(profileData);

      // Navigate to main app
      router.replace("/(app)/(tabs)");
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
    }
  };

  const isLoading = updateProfile.isPending || updateRole.isPending;

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-black">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 }}>
          {/* Header */}
          <View className="items-center mb-8">
            <View className="w-16 h-16 rounded-3xl bg-amber-500 items-center justify-center mb-4">
              <Coffee size={32} color="white" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome to Virtual Coffee
            </Text>
            <Text className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Let's set up your profile
            </Text>
          </View>

          {/* Progress indicator */}
          <View className="flex-row mb-8">
            <View className={`flex-1 h-1 rounded-full ${step >= 1 ? "bg-amber-500" : "bg-gray-200 dark:bg-gray-800"}`} />
            <View className="w-2" />
            <View className={`flex-1 h-1 rounded-full ${step >= 2 ? "bg-amber-500" : "bg-gray-200 dark:bg-gray-800"}`} />
            <View className="w-2" />
            <View className={`flex-1 h-1 rounded-full ${step >= 3 ? "bg-amber-500" : "bg-gray-200 dark:bg-gray-800"}`} />
          </View>

          {/* Step 1: Role Selection */}
          {step === 1 ? (
            <View>
              <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Choose your role
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                How do you want to use Virtual Coffee?
              </Text>

              <View className="space-y-3">
                {ROLES.map((r) => (
                  <Pressable
                    key={r.value}
                    onPress={() => setRole(r.value)}
                    className={`p-4 rounded-2xl border-2 ${
                      role === r.value
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                        : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
                    } active:opacity-70`}
                  >
                    <Text className={`text-base font-semibold mb-1 ${
                      role === r.value ? "text-amber-700 dark:text-amber-300" : "text-gray-900 dark:text-white"
                    }`}>
                      {r.label}
                    </Text>
                    <Text className="text-sm text-gray-600 dark:text-gray-400">
                      {r.description}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Step 2: Basic Info */}
          {step === 2 ? (
            <View>
              <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Tell us about yourself
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                This helps others connect with you
              </Text>

              <View className="space-y-4">
                <View>
                  <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Full Name *
                  </Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="John Doe"
                    placeholderTextColor="#9ca3af"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Field/Industry *
                  </Text>
                  <TextInput
                    value={field}
                    onChangeText={setField}
                    placeholder="Software Engineering"
                    placeholderTextColor="#9ca3af"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Experience Level
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <Pressable
                        key={level.value}
                        onPress={() => setExperience(level.value)}
                        className={`px-4 py-2 rounded-full ${
                          experience === level.value
                            ? "bg-amber-500"
                            : "bg-gray-100 dark:bg-gray-800"
                        } active:opacity-70`}
                      >
                        <Text className={`text-sm font-medium ${
                          experience === level.value
                            ? "text-white"
                            : "text-gray-700 dark:text-gray-300"
                        }`}>
                          {level.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          ) : null}

          {/* Step 3: Additional Info */}
          {step === 3 ? (
            <View>
              <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Complete your profile
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                Add more details (optional)
              </Text>

              <View className="space-y-4">
                <View>
                  <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Bio
                  </Text>
                  <TextInput
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Tell us a bit about yourself..."
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    LinkedIn URL
                  </Text>
                  <TextInput
                    value={linkedInUrl}
                    onChangeText={setLinkedInUrl}
                    placeholder="https://linkedin.com/in/yourprofile"
                    placeholderTextColor="#9ca3af"
                    autoCapitalize="none"
                    keyboardType="url"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                  />
                </View>

                {role === "host" ? (
                  <View>
                    <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Areas of Expertise (for hosts)
                    </Text>
                    <TextInput
                      value={expertise}
                      onChangeText={setExpertise}
                      placeholder="Career coaching, Technical interviews, Leadership"
                      placeholderTextColor="#9ca3af"
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                    />
                    <Text className="text-xs text-gray-400 dark:text-gray-600 mt-1">
                      Separate with commas
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom button */}
        <View className="px-6 pb-6 bg-white dark:bg-black border-t border-gray-100 dark:border-gray-900">
          <View className="flex-row gap-3 mt-4">
            {step > 1 ? (
              <Pressable
                onPress={() => setStep(step - 1)}
                disabled={isLoading}
                className="flex-1 py-4 rounded-2xl bg-gray-100 dark:bg-gray-900 items-center active:opacity-70"
              >
                <Text className="text-gray-700 dark:text-gray-300 text-base font-semibold">
                  Back
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={step === 3 ? handleComplete : handleContinue}
              disabled={
                isLoading ||
                (step === 1 && !role) ||
                (step === 2 && (!name || !field))
              }
              className="flex-1 rounded-2xl overflow-hidden active:opacity-80"
            >
              <LinearGradient
                colors={['#f59e0b', '#d97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ paddingVertical: 16, alignItems: 'center' }}
              >
                {isLoading ? (
                  <Loader2 size={20} color="white" />
                ) : (
                  <Text className="text-white text-base font-semibold">
                    {step === 3 ? "Complete" : "Continue"}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
