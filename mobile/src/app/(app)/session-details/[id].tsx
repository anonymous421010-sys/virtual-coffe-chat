import React from "react";
import { Text, View, ScrollView, Pressable, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useCoffeeSession, useJoinSession, useLeaveSession, useDeleteSession, useUser } from "@/lib/api/hooks";
import { ArrowLeft, Calendar, Clock, Users, MapPin, DollarSign, Coffee, Edit, Trash2, UserPlus, UserMinus } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function SessionDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: session, isLoading } = useCoffeeSession(id);
  const { data: user } = useUser();
  const joinSession = useJoinSession();
  const leaveSession = useLeaveSession();
  const deleteSession = useDeleteSession();

  const isHost = user?.id === session?.host.id;
  const isParticipant = session?.participants.some((p) => p.userId === user?.id);
  const isFull = session ? session.participantCount >= session.maxParticipants : false;

  const handleJoin = async () => {
    if (!id) return;
    try {
      await joinSession.mutateAsync(id);
      Alert.alert("Success", "You've joined the session!");
    } catch (error) {
      Alert.alert("Error", "Failed to join session");
    }
  };

  const handleLeave = async () => {
    if (!id) return;
    Alert.alert(
      "Leave Session",
      "Are you sure you want to leave this session?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              await leaveSession.mutateAsync(id);
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to leave session");
            }
          },
        },
      ]
    );
  };

  const handleDelete = async () => {
    if (!id) return;
    Alert.alert(
      "Delete Session",
      "Are you sure you want to delete this session? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteSession.mutateAsync(id);
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete session");
            }
          },
        },
      ]
    );
  };

  if (isLoading || !session) {
    return (
      <View className="flex-1 bg-white dark:bg-black items-center justify-center">
        <Coffee size={32} color="#f59e0b" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      {/* Header */}
      <View className="bg-white dark:bg-gray-900">
        <View className="pt-16 px-6 pb-4">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center active:opacity-70"
          >
            <ArrowLeft size={20} color="#6b7280" />
          </Pressable>
        </View>

        <View className="px-6 pb-6">
          <View className="flex-row items-center gap-2 mb-3">
            <View className="bg-amber-100 dark:bg-amber-900/30 rounded-full px-3 py-1">
              <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                {session.field}
              </Text>
            </View>
            <View className="bg-blue-100 dark:bg-blue-900/30 rounded-full px-3 py-1">
              <Text className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                {session.targetLevel}
              </Text>
            </View>
            {session.isFree ? (
              <View className="bg-green-100 dark:bg-green-900/30 rounded-full px-3 py-1">
                <Text className="text-xs font-semibold text-green-700 dark:text-green-300">
                  Free
                </Text>
              </View>
            ) : null}
          </View>

          <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {session.topic}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 py-6" showsVerticalScrollIndicator={false}>
        {/* Host Info */}
        <View className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
          <Text className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Host
          </Text>
          <View className="flex-row items-center">
            <View className="w-12 h-12 rounded-full bg-amber-500 items-center justify-center mr-3">
              <Text className="text-lg font-bold text-white">
                {session.host.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-gray-900 dark:text-white">
                {session.host.name}
              </Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400">
                {session.host.field || "Host"} • {session.host.experience || "Expert"}
              </Text>
            </View>
          </View>
        </View>

        {/* Session Details */}
        <View className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
          <Text className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Details
          </Text>

          <View className="space-y-3">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                <Calendar size={18} color="#6b7280" />
              </View>
              <View>
                <Text className="text-xs text-gray-500 dark:text-gray-400">Date</Text>
                <Text className="text-sm font-medium text-gray-900 dark:text-white">
                  {session.date}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                <Clock size={18} color="#6b7280" />
              </View>
              <View>
                <Text className="text-xs text-gray-500 dark:text-gray-400">Time & Duration</Text>
                <Text className="text-sm font-medium text-gray-900 dark:text-white">
                  {session.time} ({session.duration} minutes)
                </Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                <Users size={18} color="#6b7280" />
              </View>
              <View>
                <Text className="text-xs text-gray-500 dark:text-gray-400">Participants</Text>
                <Text className="text-sm font-medium text-gray-900 dark:text-white">
                  {session.participantCount} / {session.maxParticipants}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description */}
        <View className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
          <Text className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
            About this session
          </Text>
          <Text className="text-sm text-gray-700 dark:text-gray-300 leading-6">
            {session.description}
          </Text>
        </View>

        {/* Participants List */}
        {session.participants.length > 0 ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-4 mb-4">
            <Text className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
              Participants ({session.participantCount})
            </Text>
            <View className="space-y-2">
              {session.participants.map((participant) => (
                <View key={participant.id} className="flex-row items-center py-2">
                  <View className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 items-center justify-center mr-3">
                    <Text className="text-xs font-bold text-gray-600 dark:text-gray-400">
                      {participant.user.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-900 dark:text-white">
                      {participant.user.name}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400">
                      {participant.user.field || "Participant"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Actions */}
      <View className="bg-white dark:bg-gray-900 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
        {isHost ? (
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => router.push(`/edit-session/${id}`)}
              className="flex-1 flex-row items-center justify-center py-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl active:opacity-70"
            >
              <Edit size={18} color="#f59e0b" />
              <Text className="text-base font-semibold text-amber-700 dark:text-amber-300 ml-2">
                Edit
              </Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              disabled={deleteSession.isPending}
              className="flex-1 flex-row items-center justify-center py-4 bg-red-50 dark:bg-red-900/20 rounded-2xl active:opacity-70"
            >
              <Trash2 size={18} color="#ef4444" />
              <Text className="text-base font-semibold text-red-600 dark:text-red-400 ml-2">
                Delete
              </Text>
            </Pressable>
          </View>
        ) : isParticipant ? (
          <Pressable
            onPress={handleLeave}
            disabled={leaveSession.isPending}
            className="flex-row items-center justify-center py-4 bg-red-50 dark:bg-red-900/20 rounded-2xl active:opacity-70"
          >
            <UserMinus size={18} color="#ef4444" />
            <Text className="text-base font-semibold text-red-600 dark:text-red-400 ml-2">
              Leave Session
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleJoin}
            disabled={joinSession.isPending || isFull}
            className="rounded-2xl overflow-hidden active:opacity-80"
          >
            <LinearGradient
              colors={isFull ? ['#9ca3af', '#6b7280'] : ['#f59e0b', '#d97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
            >
              <UserPlus size={18} color="white" />
              <Text className="text-white text-base font-semibold ml-2">
                {isFull ? "Session Full" : "Join Session"}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </View>
  );
}
