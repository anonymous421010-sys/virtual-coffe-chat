import React from "react";
import { Text, View, ScrollView, Pressable } from "react-native";
import { useNotifications, useMarkNotificationRead, useDeleteNotification } from "@/lib/api/hooks";
import { Bell, Trash2, Check, Coffee } from "lucide-react-native";

export default function NotificationsTab() {
  const { data: notifications = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const deleteNotification = useDeleteNotification();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (id: string) => {
    await markRead.mutateAsync(id);
  };

  const handleDelete = async (id: string) => {
    await deleteNotification.mutateAsync(id);
  };

  return (
    <View className="flex-1 bg-gray-50 dark:bg-black">
      {/* Header */}
      <View className="bg-white dark:bg-gray-900 px-6 pt-16 pb-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900 dark:text-white">
              Notifications
            </Text>
            {unreadCount > 0 ? (
              <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {unreadCount} unread
              </Text>
            ) : null}
          </View>
          <View className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 items-center justify-center">
            <Bell size={20} color="#f59e0b" />
          </View>
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 px-6 py-4" showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Coffee size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">Loading notifications...</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View className="bg-white dark:bg-gray-900 rounded-2xl p-6 items-center">
            <Bell size={32} color="#9ca3af" />
            <Text className="text-gray-500 dark:text-gray-400 mt-2">
              No notifications
            </Text>
            <Text className="text-sm text-gray-400 dark:text-gray-600 mt-1 text-center">
              You're all caught up!
            </Text>
          </View>
        ) : (
          <View className="gap-2 pb-6">
            {notifications.map((notification) => (
              <View
                key={notification.id}
                className={`bg-white dark:bg-gray-900 rounded-2xl p-4 ${
                  !notification.read ? "border-l-4 border-amber-500" : ""
                }`}
              >
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1 mr-3">
                    <Text className="text-sm font-bold text-gray-900 dark:text-white mb-1">
                      {notification.title}
                    </Text>
                    <Text className="text-sm text-gray-600 dark:text-gray-400">
                      {notification.message}
                    </Text>
                  </View>
                  {!notification.read ? (
                    <View className="w-2 h-2 rounded-full bg-amber-500 mt-1" />
                  ) : null}
                </View>

                <Text className="text-xs text-gray-400 dark:text-gray-600 mb-3">
                  {new Date(notification.createdAt).toLocaleString()}
                </Text>

                <View className="flex-row gap-2">
                  {!notification.read ? (
                    <Pressable
                      onPress={() => handleMarkRead(notification.id)}
                      disabled={markRead.isPending}
                      className="flex-row items-center px-3 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl active:opacity-70"
                    >
                      <Check size={14} color="#f59e0b" />
                      <Text className="text-xs font-semibold text-amber-700 dark:text-amber-300 ml-1">
                        Mark as read
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => handleDelete(notification.id)}
                    disabled={deleteNotification.isPending}
                    className="flex-row items-center px-3 py-2 bg-red-50 dark:bg-red-900/20 rounded-xl active:opacity-70"
                  >
                    <Trash2 size={14} color="#ef4444" />
                    <Text className="text-xs font-semibold text-red-700 dark:text-red-300 ml-1">
                      Delete
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
