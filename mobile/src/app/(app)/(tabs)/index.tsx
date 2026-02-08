import React, { useEffect } from "react";
import { Text, View, ScrollView, Pressable, Image } from "react-native";
import { router } from "expo-router";
import { useUser, useCoffeeSessions } from "@/lib/api/hooks";
import { Coffee, Plus, ArrowRight, Calendar, Users, TrendingUp } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const CATEGORIES = [
  { id: "tech", label: "Tech", emoji: "💻" },
  { id: "design", label: "Design", emoji: "🎨" },
  { id: "business", label: "Business", emoji: "💼" },
  { id: "marketing", label: "Marketing", emoji: "📱" },
  { id: "product", label: "Product", emoji: "🚀" },
  { id: "career", label: "Career", emoji: "📈" },
];

export default function HomeTab() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: sessions = [], isLoading: sessionsLoading } = useCoffeeSessions();

  // Check if user needs to complete onboarding
  useEffect(() => {
    if (!userLoading && user && (!user.name || !user.role)) {
      router.replace("/onboarding");
    }
  }, [user, userLoading]);

  if (userLoading) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <Coffee size={32} color="#f59e0b" />
      </View>
    );
  }

  const upcomingSessions = sessions.slice(0, 3);

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-white dark:bg-gray-900 px-6 pt-16 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <Text className="text-sm text-gray-500 dark:text-gray-400">Welcome back,</Text>
              <Text className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {user?.name || "User"}
              </Text>
            </View>
            <View className="w-12 h-12 rounded-full bg-amber-500 items-center justify-center">
              <Coffee size={24} color="white" />
            </View>
          </View>

          {/* Quick Stats */}
          <View className="flex-row gap-3 mt-4">
            <View className="flex-1 bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-4">
              <Calendar size={20} color="#f59e0b" />
              <Text className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                {sessions.length}
              </Text>
              <Text className="text-xs text-gray-600 dark:text-gray-400">
                Available Sessions
              </Text>
            </View>
            <View className="flex-1 bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4">
              <Users size={20} color="#3b82f6" />
              <Text className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                {sessions.reduce((acc, s) => acc + s.participantCount, 0)}
              </Text>
              <Text className="text-xs text-gray-600 dark:text-gray-400">
                Active Members
              </Text>
            </View>
          </View>
        </View>

        {/* Categories */}
        <View className="px-6 py-6">
          <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Browse by Category
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
          >
            {CATEGORIES.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => router.push("/discover")}
                className="bg-white dark:bg-gray-900 rounded-2xl px-5 py-4 items-center active:opacity-70"
                style={{ minWidth: 100 }}
              >
                <Text className="text-3xl mb-2">{cat.emoji}</Text>
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Featured Sessions */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              Featured Sessions
            </Text>
            <Pressable
              onPress={() => router.push("/discover")}
              className="active:opacity-70"
            >
              <Text className="text-sm font-semibold text-amber-600 dark:text-amber-500">
                See all
              </Text>
            </Pressable>
          </View>

          {sessionsLoading ? (
            <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
              <Text className="text-gray-500 dark:text-gray-400">Loading sessions...</Text>
            </View>
          ) : upcomingSessions.length === 0 ? (
            <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
              <Coffee size={32} color="#9ca3af" />
              <Text className="text-gray-500 dark:text-gray-400 mt-2">
                No sessions available yet
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {upcomingSessions.map((session) => (
                <Pressable
                  key={session.id}
                  onPress={() => router.push(`/session-details/${session.id}`)}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-4 active:opacity-70"
                >
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1 mr-3">
                      <Text className="text-base font-bold text-gray-900 dark:text-white mb-1">
                        {session.topic}
                      </Text>
                      <Text className="text-sm text-gray-600 dark:text-gray-400" numberOfLines={2}>
                        {session.description}
                      </Text>
                    </View>
                    <View className="bg-amber-100 dark:bg-amber-900/30 rounded-full px-3 py-1">
                      <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                        {session.field}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-4">
                    <View className="flex-row items-center">
                      <Calendar size={14} color="#9ca3af" />
                      <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                        {session.date} at {session.time}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <Users size={14} color="#9ca3af" />
                      <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                        {session.participantCount}/{session.maxParticipants}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <View className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 items-center justify-center mr-2">
                      <Text className="text-xs font-bold text-gray-600 dark:text-gray-400">
                        {session.host.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                        {session.host.name}
                      </Text>
                      <Text className="text-xs text-gray-500 dark:text-gray-400">
                        {session.host.field || "Host"}
                      </Text>
                    </View>
                    <ArrowRight size={16} color="#9ca3af" />
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* CTA for Hosts */}
        {user?.role === "host" ? (
          <View className="px-6 pb-8">
            <Pressable
              onPress={() => router.push("/create-session")}
              className="rounded-2xl overflow-hidden active:opacity-80"
            >
              <LinearGradient
                colors={['#f59e0b', '#d97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <View className="flex-1 mr-4">
                  <Text className="text-lg font-bold text-white mb-1">
                    Host a Session
                  </Text>
                  <Text className="text-sm text-white/90">
                    Share your expertise with others
                  </Text>
                </View>
                <View className="w-10 h-10 rounded-full bg-white/20 items-center justify-center">
                  <Plus size={20} color="white" />
                </View>
              </LinearGradient>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
