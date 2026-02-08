import { z } from "zod";

// ============================================
// User Profile Types
// ============================================

export const UpdateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  field: z.string().max(100).optional(),
  experience: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
  linkedInUrl: z.string().url().optional().or(z.literal("")),
  expertise: z.string().max(500).optional(), // Comma-separated list
});

export const UpdateRoleSchema = z.object({
  role: z.enum(["participant", "host"]),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type UpdateRoleInput = z.infer<typeof UpdateRoleSchema>;

// ============================================
// Coffee Session Types
// ============================================

export const CreateSessionSchema = z.object({
  topic: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  field: z.string().min(1).max(100),
  targetLevel: z.enum(["beginner", "intermediate", "advanced", "all"]),
  maxParticipants: z.number().int().min(2).max(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), // ISO date format YYYY-MM-DD
  time: z.string().regex(/^\d{2}:\d{2}$/), // HH:MM format
  duration: z.number().int().min(15).max(240), // 15 minutes to 4 hours
  recurring: z.boolean().optional().default(false),
  isFree: z.boolean().optional().default(true),
});

export const UpdateSessionSchema = z.object({
  topic: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(1000).optional(),
  field: z.string().min(1).max(100).optional(),
  targetLevel: z.enum(["beginner", "intermediate", "advanced", "all"]).optional(),
  maxParticipants: z.number().int().min(2).max(50).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  duration: z.number().int().min(15).max(240).optional(),
  recurring: z.boolean().optional(),
  isFree: z.boolean().optional(),
});

export const SessionFiltersSchema = z.object({
  field: z.string().optional(),
  targetLevel: z.enum(["beginner", "intermediate", "advanced", "all"]).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export type CreateSessionInput = z.infer<typeof CreateSessionSchema>;
export type UpdateSessionInput = z.infer<typeof UpdateSessionSchema>;
export type SessionFiltersInput = z.infer<typeof SessionFiltersSchema>;

// ============================================
// Feedback Types
// ============================================

export const CreateFeedbackSchema = z.object({
  sessionId: z.string(),
  toId: z.string(), // User receiving the feedback
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export type CreateFeedbackInput = z.infer<typeof CreateFeedbackSchema>;

// ============================================
// Response Types
// ============================================

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string | null;
  field: string | null;
  experience: string | null;
  bio: string | null;
  linkedInUrl: string | null;
  expertise: string | null;
  createdAt: string;
}

export interface CoffeeSessionDetail {
  id: string;
  topic: string;
  description: string;
  field: string;
  targetLevel: string;
  maxParticipants: number;
  date: string;
  time: string;
  duration: number;
  recurring: boolean;
  isFree: boolean;
  createdAt: string;
  updatedAt: string;
  host: {
    id: string;
    name: string;
    role: string | null;
    field: string | null;
    experience: string | null;
  };
  participants: Array<{
    id: string;
    userId: string;
    status: string;
    createdAt: string;
    user: {
      id: string;
      name: string;
      role: string | null;
      field: string | null;
      experience: string | null;
    };
  }>;
  participantCount: number;
}

export interface SessionFeedback {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  from: {
    id: string;
    name: string;
  };
  to: {
    id: string;
    name: string;
  };
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
