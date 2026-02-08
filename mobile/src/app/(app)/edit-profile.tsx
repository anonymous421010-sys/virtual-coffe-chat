import React, { useState, useEffect } from "react";
import { Text, View, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { router } from "expo-router";
import { useUser, useUpdateProfile } from "@/lib/api/hooks";
import { ArrowLeft, Save, Coffee } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
] as const;

export default function EditProfile() {
  const { data: user, isLoading: userLoading } = useUser();
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState<string>("");
  const [field, setField] = useState<string>("");
  const [experience, setExperience] = useState<"beginner" | "intermediate" | "advanced" | "expert">("intermediate");
  const [bio, setBio] = useState<string>("");
  const [linkedInUrl, setLinkedInUrl] = useState<string>("");
  const [expertise, setExpertise] = useState<string>("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setField(user.field || "");
      setExperience((user.experience as any) || "intermediate");
      setBio(user.bio || "");
      setLinkedInUrl(user.linkedInUrl || "");
      setExpertise(user.expertise || "");
    }
  }, [user]);

  const handleSave = async () => {
    if (!name.trim() || !field.trim()) {
      Alert.alert("Error", "Name and field are required");
      return;
    }

    try {
      const profileData: any = {
        name: name.trim(),
        field: field.trim(),
        experience,
        bio: bio.trim() || undefined,
        linkedInUrl: linkedInUrl.trim() || undefined,
      };

      if (user?.role === "host" && expertise.trim()) {
        profileData.expertise = expertise.trim();
      }

      await updateProfile.mutateAsync(profileData);
      Alert.alert("Success", "Profile updated successfully");
      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
    }
  };

  if (userLoading) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <Coffee size={32} color="#f59e0b" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      {/* Header */}
      <View className="bg-white dark:bg-gray-900 px-6 pt-16 pb-4">
        <View className="flex-row items-center justify-between mb-4">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center active:opacity-70"
          >
            <ArrowLeft size={20} color="#6b7280" />
          </Pressable>
          <Text className="text-xl font-bold text-gray-900 dark:text-white">
            Edit Profile
          </Text>
          <View className="w-10" />
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}>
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
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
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
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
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
                        : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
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
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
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
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            {user?.role === "host" ? (
              <View>
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Areas of Expertise (for hosts)
                </Text>
                <TextInput
                  value={expertise}
                  onChangeText={setExpertise}
                  placeholder="Career coaching, Technical interviews, Leadership"
                  placeholderTextColor="#9ca3af"
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                />
                <Text className="text-xs text-gray-400 dark:text-gray-600 mt-1">
                  Separate with commas
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>

        {/* Save Button */}
        <View className="px-6 pb-6 bg-gray-50 dark:bg-black border-t border-gray-100 dark:border-gray-900">
          <Pressable
            onPress={handleSave}
            disabled={updateProfile.isPending || !name.trim() || !field.trim()}
            className="rounded-2xl overflow-hidden active:opacity-80 mt-4"
          >
            <LinearGradient
              colors={['#f59e0b', '#d97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
            >
              <Save size={18} color="white" />
              <Text className="text-white text-base font-semibold ml-2">
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
