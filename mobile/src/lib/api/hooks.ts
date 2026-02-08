import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type {
  UserProfile,
  UpdateProfileInput,
  CoffeeSessionDetail,
  CreateSessionInput,
  UpdateSessionInput,
  SessionFiltersInput,
  Notification,
  CreateFeedbackInput,
} from "../../../../backend/src/types";

// ============================================
// User Hooks
// ============================================

export const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await api.get<{ data: UserProfile }>("/api/user/profile");
      return response.data;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: UpdateProfileInput) => {
      const response = await api.put<{ data: UserProfile }>("/api/user/profile", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (role: "participant" | "host") => {
      const response = await api.put<{ data: UserProfile }>("/api/user/role", { role });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
};

// ============================================
// Coffee Session Hooks
// ============================================

export const useCoffeeSessions = (filters?: SessionFiltersInput) => {
  return useQuery({
    queryKey: ["sessions", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.field) params.append("field", filters.field);
      if (filters?.targetLevel) params.append("targetLevel", filters.targetLevel);
      if (filters?.dateFrom) params.append("dateFrom", filters.dateFrom);
      if (filters?.dateTo) params.append("dateTo", filters.dateTo);

      const url = `/api/sessions${params.toString() ? `?${params.toString()}` : ""}`;
      const response = await api.get<{ data: CoffeeSessionDetail[] }>(url);
      return response.data;
    },
  });
};

export const useCoffeeSession = (id: string) => {
  return useQuery({
    queryKey: ["session", id],
    queryFn: async () => {
      const response = await api.get<{ data: CoffeeSessionDetail }>(`/api/sessions/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useMySessions = () => {
  return useQuery({
    queryKey: ["my-sessions"],
    queryFn: async () => {
      const response = await api.get<{ data: CoffeeSessionDetail[] }>("/api/sessions/my-sessions");
      return response.data;
    },
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateSessionInput) => {
      const response = await api.post<{ data: CoffeeSessionDetail }>("/api/sessions", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    },
  });
};

export const useUpdateSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateSessionInput }) => {
      const response = await api.put<{ data: CoffeeSessionDetail }>(`/api/sessions/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["session", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    },
  });
};

export const useDeleteSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    },
  });
};

export const useJoinSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await api.post<{ data: any }>(`/api/sessions/${sessionId}/join`, {});
      return response.data;
    },
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ["session", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    },
  });
};

export const useLeaveSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      await api.delete(`/api/sessions/${sessionId}/leave`);
    },
    onSuccess: (_, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ["session", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["my-sessions"] });
    },
  });
};

// ============================================
// Notification Hooks
// ============================================

export const useNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await api.get<{ data: Notification[] }>("/api/notifications");
      return response.data;
    },
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.put(`/api/notifications/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

// ============================================
// Feedback Hooks
// ============================================

export const useCreateFeedback = () => {
  return useMutation({
    mutationFn: async (data: CreateFeedbackInput) => {
      const response = await api.post("/api/feedback", data);
      return response;
    },
  });
};
