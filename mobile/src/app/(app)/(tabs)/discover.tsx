import React, { useState } from "react";
import { Text, View, ScrollView, Pressable, TextInput } from "react-native";
import { useCoffeeSessions } from "@/lib/api/hooks";
import { Search, Filter, Calendar, Users, ArrowRight, Coffee, SlidersHorizontal } from "lucide-react-native";
import { router } from "expo-router";

const FIELDS = ["All", "Tech", "Design", "Business", "Marketing", "Product", "Career"];
const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

export default function DiscoverTab() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedField, setSelectedField] = useState<string>("All");
  const [selectedLevel, setSelectedLevel] = useState<string>("All");

  const { data: sessions = [], isLoading } = useCoffeeSessions();

  const filteredSessions = sessions.filter((session) => {
    const matchesSearch = session.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         session.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesField = selectedField === "All" || session.field.toLowerCase() === selectedField.toLowerCase();
    const matchesLevel = selectedLevel === "All" || session.targetLevel.toLowerCase() === selectedLevel.toLowerCase();
    return matchesSearch && matchesField && matchesLevel;
  });

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      {/* Header */}
      <View className="bg-white dark:bg-gray-900 px-6 pt-16 pb-4">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Discover Sessions
        </Text>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-50 dark:bg-gray-800 rounded-2xl px-4 py-3 mb-4">
          <Search size={20} color="#9ca3af" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search sessions..."
            placeholderTextColor="#9ca3af"
            className="flex-1 ml-3 text-gray-900 dark:text-white text-base"
          />
        </View>

        {/* Field Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
          className="mb-3"
        >
          {FIELDS.map((field) => (
            <Pressable
              key={field}
              onPress={() => setSelectedField(field)}
              className={`px-4 py-2 rounded-full ${
                selectedField === field
                  ? "bg-amber-500"
                  : "bg-gray-100 dark:bg-gray-800"
              } active:opacity-70`}
            >
              <Text className={`text-sm font-medium ${
                selectedField === field
                  ? "text-white"
                  : "text-gray-700 dark:text-gray-300"
              }`}>
                {field}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Level Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {LEVELS.map((level) => (
            <Pressable
              key={level}
              onPress={() => setSelectedLevel(level)}
              className={`px-4 py-2 rounded-full border ${
                selectedLevel === level
                  ? "border-amber-500 bg-amber-50 dark:bg-amber-900/20"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
              } active:opacity-70`}
            >
              <Text className={`text-sm font-medium ${
                selectedLevel === level
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-gray-700 dark:text-gray-300"
              }`}>
                {level}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false}>
        <Text className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {filteredSessions.length} session{filteredSessions.length !== 1 ? "s" : ""} found
        </Text>

        {isLoading ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Coffee size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">Loading sessions...</Text>
          </View>
        ) : filteredSessions.length === 0 ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Search size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">
              No sessions found
            </Text>
            <Text className="text-sm text-gray-400 dark:text-gray-600 mt-1 text-center">
              Try adjusting your filters
            </Text>
          </View>
        ) : (
          <View className="gap-3 pb-6">
            {filteredSessions.map((session) => (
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
                      <View className="bg-blue-100 dark:bg-blue-900/30 rounded-full px-2 py-1">
                        <Text className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                          {session.targetLevel}
                        </Text>
                      </View>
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
