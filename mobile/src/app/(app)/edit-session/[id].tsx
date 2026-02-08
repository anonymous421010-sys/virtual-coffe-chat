import React, { useState, useEffect } from "react";
import { Text, View, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useCoffeeSession, useUpdateSession } from "@/lib/api/hooks";
import { ArrowLeft, Save, Coffee } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const TARGET_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "all", label: "All Levels" },
] as const;

export default function EditSession() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: session, isLoading: sessionLoading } = useCoffeeSession(id);
  const updateSession = useUpdateSession();

  const [topic, setTopic] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [field, setField] = useState<string>("");
  const [targetLevel, setTargetLevel] = useState<"beginner" | "intermediate" | "advanced" | "all">("all");
  const [maxParticipants, setMaxParticipants] = useState<string>("10");
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [duration, setDuration] = useState<string>("60");

  useEffect(() => {
    if (session) {
      setTopic(session.topic);
      setDescription(session.description);
      setField(session.field);
      setTargetLevel(session.targetLevel as any);
      setMaxParticipants(session.maxParticipants.toString());
      setDate(session.date);
      setTime(session.time);
      setDuration(session.duration.toString());
    }
  }, [session]);

  const handleSave = async () => {
    if (!id) return;

    // Validation
    if (!topic.trim() || !description.trim() || !field.trim() || !date.trim() || !time.trim()) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert("Error", "Date must be in YYYY-MM-DD format (e.g., 2026-03-15)");
      return;
    }

    // Validate time format (HH:MM)
    if (!/^\d{2}:\d{2}$/.test(time)) {
      Alert.alert("Error", "Time must be in HH:MM format (e.g., 14:30)");
      return;
    }

    try {
      await updateSession.mutateAsync({
        id,
        data: {
          topic: topic.trim(),
          description: description.trim(),
          field: field.trim(),
          targetLevel,
          maxParticipants: parseInt(maxParticipants) || 10,
          date: date.trim(),
          time: time.trim(),
          duration: parseInt(duration) || 60,
        },
      });

      Alert.alert("Success", "Session updated successfully!");
      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to update session");
    }
  };

  if (sessionLoading || !session) {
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
            Edit Session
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
                Session Topic *
              </Text>
              <TextInput
                value={topic}
                onChangeText={setTopic}
                placeholder="e.g., Breaking into Product Management"
                placeholderTextColor="#9ca3af"
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Description *
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="What will you discuss in this session?"
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Field *
              </Text>
              <TextInput
                value={field}
                onChangeText={setField}
                placeholder="e.g., Product Management"
                placeholderTextColor="#9ca3af"
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Target Level
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {TARGET_LEVELS.map((level) => (
                  <Pressable
                    key={level.value}
                    onPress={() => setTargetLevel(level.value)}
                    className={`px-4 py-2 rounded-full ${
                      targetLevel === level.value
                        ? "bg-amber-500"
                        : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
                    } active:opacity-70`}
                  >
                    <Text className={`text-sm font-medium ${
                      targetLevel === level.value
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
                Date * (YYYY-MM-DD)
              </Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="2026-03-15"
                placeholderTextColor="#9ca3af"
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Time * (HH:MM)
              </Text>
              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="14:30"
                placeholderTextColor="#9ca3af"
                className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
              />
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Duration (minutes)
                </Text>
                <TextInput
                  value={duration}
                  onChangeText={setDuration}
                  placeholder="60"
                  keyboardType="number-pad"
                  placeholderTextColor="#9ca3af"
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                />
              </View>

              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Max Participants
                </Text>
                <TextInput
                  value={maxParticipants}
                  onChangeText={setMaxParticipants}
                  placeholder="10"
                  keyboardType="number-pad"
                  placeholderTextColor="#9ca3af"
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-gray-900 dark:text-white text-base"
                />
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Save Button */}
        <View className="px-6 pb-6 bg-gray-50 dark:bg-black border-t border-gray-100 dark:border-gray-900">
          <Pressable
            onPress={handleSave}
            disabled={updateSession.isPending}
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
                {updateSession.isPending ? "Saving..." : "Save Changes"}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
