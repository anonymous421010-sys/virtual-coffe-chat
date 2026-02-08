import React, { useState } from "react";
import { Text, View, ScrollView, Pressable } from "react-native";
import { useMySessions } from "@/lib/api/hooks";
import { Calendar, Users, Clock, Coffee, ArrowRight } from "lucide-react-native";
import { router } from "expo-router";

type TabType = "upcoming" | "past";

export default function SessionsTab() {
  const [activeTab, setActiveTab] = useState<TabType>("upcoming");
  const { data: sessions = [], isLoading } = useMySessions();

  const now = new Date();
  const upcomingSessions = sessions.filter((session) => {
    const sessionDate = new Date(`${session.date}T${session.time}`);
    return sessionDate >= now;
  });

  const pastSessions = sessions.filter((session) => {
    const sessionDate = new Date(`${session.date}T${session.time}`);
    return sessionDate < now;
  });

  const displaySessions = activeTab === "upcoming" ? upcomingSessions : pastSessions;

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      {/* Header */}
      <View className="bg-white dark:bg-gray-900 px-6 pt-16 pb-4">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          My Sessions
        </Text>

        {/* Tabs */}
        <View className="flex-row bg-gray-100 dark:bg-gray-800 rounded-2xl p-1">
          <Pressable
            onPress={() => setActiveTab("upcoming")}
            className={`flex-1 py-2 rounded-xl ${
              activeTab === "upcoming"
                ? "bg-white dark:bg-gray-700"
                : ""
            } active:opacity-70`}
          >
            <Text className={`text-center text-sm font-semibold ${
              activeTab === "upcoming"
                ? "text-amber-600 dark:text-amber-400"
                : "text-gray-600 dark:text-gray-400"
            }`}>
              Upcoming ({upcomingSessions.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("past")}
            className={`flex-1 py-2 rounded-xl ${
              activeTab === "past"
                ? "bg-white dark:bg-gray-700"
                : ""
            } active:opacity-70`}
          >
            <Text className={`text-center text-sm font-semibold ${
              activeTab === "past"
                ? "text-amber-600 dark:text-amber-400"
                : "text-gray-600 dark:text-gray-400"
            }`}>
              Past ({pastSessions.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Coffee size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">Loading sessions...</Text>
          </View>
        ) : displaySessions.length === 0 ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Calendar size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">
              No {activeTab} sessions
            </Text>
            <Text className="text-sm text-gray-400 dark:text-gray-600 mt-1 text-center">
              {activeTab === "upcoming"
                ? "Join a session from the Discover tab"
                : "Your past sessions will appear here"}
            </Text>
          </View>
        ) : (
          <View className="gap-3 pb-6">
            {displaySessions.map((session) => (
              <Pressable
                key={session.id}
                onPress={() => router.push(`/session-details/${session.id}`)}
                className="bg-white dark:bg-gray-900 rounded-2xl p-4 active:opacity-70"
              >
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1 mr-3">
                    <View className="flex-row items-center gap-2 mb-2">
                      <View className="bg-amber-100 dark:bg-amber-900/30 rounded-full px-2 py-1">
                        <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                          {session.field}
                        </Text>
                      </View>
                      {activeTab === "past" ? (
                        <View className="bg-gray-100 dark:bg-gray-800 rounded-full px-2 py-1">
                          <Text className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                            Completed
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text className="text-base font-bold text-gray-900 dark:text-white mb-1">
                      {session.topic}
                    </Text>
                    <Text className="text-sm text-gray-600 dark:text-gray-400" numberOfLines={2}>
                      {session.description}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-4 mb-3">
                  <View className="flex-row items-center">
                    <Calendar size={14} color="#9ca3af" />
                    <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                      {session.date}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Clock size={14} color="#9ca3af" />
                    <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                      {session.time}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Users size={14} color="#9ca3af" />
                    <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                      {session.participantCount}/{session.maxParticipants}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center pt-3 border-t border-gray-100 dark:border-gray-800">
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
      </ScrollView>
    </View>
  );
}
