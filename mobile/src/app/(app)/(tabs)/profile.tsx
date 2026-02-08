import React from "react";
import { Text, View, ScrollView, Pressable, Alert } from "react-native";
import { router } from "expo-router";
import { useUser } from "@/lib/api/hooks";
import { authClient } from "@/lib/auth/auth-client";
import { User, Edit, LogOut, Mail, Briefcase, Award, Linkedin, Coffee, ChevronRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function ProfileTab() {
  const { data: user, isLoading } = useUser();

  const handleSignOut = async () => {
    await authClient.signOut();
  };

  const handleEditProfile = () => {
    router.push("/edit-profile");
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <Coffee size={32} color="#f59e0b" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header with gradient */}
        <View className="bg-white dark:bg-gray-900 pb-6">
          <LinearGradient
            colors={['#f59e0b', '#d97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingTop: 64, paddingBottom: 80, paddingHorizontal: 24 }}
          >
            <View className="items-center">
              <View className="w-24 h-24 rounded-full bg-white/20 items-center justify-center mb-4">
                <Text className="text-4xl font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <View className="px-6 -mt-12">
            <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm">
              <View className="items-center mb-4">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {user?.name || "User"}
                </Text>
                <View className="bg-amber-100 dark:bg-amber-900/30 rounded-full px-3 py-1">
                  <Text className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                    {user?.role === "host" ? "Host" : "Participant"}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={handleEditProfile}
                className="flex-row items-center justify-center py-3 bg-gray-100 dark:bg-gray-800 rounded-xl active:opacity-70"
              >
                <Edit size={16} color="#6b7280" />
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-2">
                  Edit Profile
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Profile Details */}
        <View className="px-6 py-6">
          <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            About
          </Text>

          <View className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
            {user?.email ? (
              <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                  <Mail size={18} color="#6b7280" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Email
                  </Text>
                  <Text className="text-sm font-medium text-gray-900 dark:text-white">
                    {user.email}
                  </Text>
                </View>
              </View>
            ) : null}

            {user?.field ? (
              <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                  <Briefcase size={18} color="#6b7280" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Field
                  </Text>
                  <Text className="text-sm font-medium text-gray-900 dark:text-white">
                    {user.field}
                  </Text>
                </View>
              </View>
            ) : null}

            {user?.experience ? (
              <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                  <Award size={18} color="#6b7280" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Experience
                  </Text>
                  <Text className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                    {user.experience}
                  </Text>
                </View>
              </View>
            ) : null}

            {user?.linkedInUrl ? (
              <Pressable
                onPress={() => {
                  // Open LinkedIn URL
                }}
                className="flex-row items-center px-4 py-4 active:opacity-70"
              >
                <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                  <Linkedin size={18} color="#6b7280" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    LinkedIn
                  </Text>
                  <Text className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    View Profile
                  </Text>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </Pressable>
            ) : null}
          </View>

          {user?.bio ? (
            <View className="mt-4">
              <Text className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                Bio
              </Text>
              <View className="bg-white dark:bg-gray-900 rounded-2xl p-4">
                <Text className="text-sm text-gray-700 dark:text-gray-300 leading-6">
                  {user.bio}
                </Text>
              </View>
            </View>
          ) : null}

          {user?.role === "host" && user?.expertise ? (
            <View className="mt-4">
              <Text className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                Expertise
              </Text>
              <View className="bg-white dark:bg-gray-900 rounded-2xl p-4">
                <View className="flex-row flex-wrap gap-2">
                  {user.expertise.split(",").map((exp, index) => (
                    <View
                      key={index}
                      className="bg-amber-100 dark:bg-amber-900/30 rounded-full px-3 py-2"
                    >
                      <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                        {exp.trim()}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* Sign Out Button */}
        <View className="px-6 pb-8">
          <Pressable
            onPress={handleSignOut}
            className="flex-row items-center justify-center py-4 bg-red-50 dark:bg-red-900/20 rounded-2xl active:opacity-70"
          >
            <LogOut size={18} color="#ef4444" />
            <Text className="text-base font-semibold text-red-600 dark:text-red-400 ml-2">
              Sign Out
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
