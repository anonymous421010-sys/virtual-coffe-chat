import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { prisma } from "../prisma";
import {
  CreateSessionSchema,
  UpdateSessionSchema,
  SessionFiltersSchema,
  type CoffeeSessionDetail,
} from "../types";

type Variables = {
  user: { id: string; email: string; name: string } | null;
  session: any;
};

const coffeeSessionsRouter = new Hono<{ Variables: Variables }>();

// Middleware to require authentication
const requireAuth = async (c: any, next: any) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  await next();
};

// Helper function to format session data
const formatSession = (session: any): CoffeeSessionDetail => {
  return {
    id: session.id,
    topic: session.topic,
    description: session.description,
    field: session.field,
    targetLevel: session.targetLevel,
    maxParticipants: session.maxParticipants,
    date: session.date,
    time: session.time,
    duration: session.duration,
    recurring: session.recurring,
    isFree: session.isFree,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
    host: {
      id: session.host.id,
      name: session.host.name,
      role: session.host.role,
      field: session.host.field,
      experience: session.host.experience,
    },
    participants: session.participants.map((p: any) => ({
      id: p.id,
      userId: p.userId,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
      user: {
        id: p.user.id,
        name: p.user.name,
        role: p.user.role,
        field: p.user.field,
        experience: p.user.experience,
      },
    })),
    participantCount: session.participants.filter((p: any) => p.status === "approved" || p.status === "joined").length,
  };
};

// GET /api/coffee-sessions - List all upcoming sessions (with filters)
coffeeSessionsRouter.get("/", zValidator("query", SessionFiltersSchema), async (c) => {
  const filters = c.req.valid("query");

  try {
    const where: any = {};

    if (filters.field) {
      where.field = filters.field;
    }

    if (filters.targetLevel) {
      where.targetLevel = filters.targetLevel;
    }

    // Date filtering
    if (filters.dateFrom || filters.dateTo) {
      where.date = {};
      if (filters.dateFrom) {
        where.date.gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        where.date.lte = filters.dateTo;
      }
    }

    const sessions = await prisma.coffeeSession.findMany({
      where,
      include: {
        host: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                field: true,
                experience: true,
              },
            },
          },
        },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    const formattedSessions = sessions.map(formatSession);
    return c.json({ data: formattedSessions });
  } catch (error) {
    console.error("Error fetching coffee sessions:", error);
    return c.json(
      { error: { message: "Failed to fetch coffee sessions", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// GET /api/coffee-sessions/:id - Get session details with participants
coffeeSessionsRouter.get("/:id", async (c) => {
  const { id } = c.req.param();

  try {
    const session = await prisma.coffeeSession.findUnique({
      where: { id },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                field: true,
                experience: true,
              },
            },
          },
        },
      },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    return c.json({ data: formatSession(session) });
  } catch (error) {
    console.error("Error fetching session details:", error);
    return c.json(
      { error: { message: "Failed to fetch session details", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// POST /api/coffee-sessions - Create new session (host only)
coffeeSessionsRouter.post("/", requireAuth, zValidator("json", CreateSessionSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  // Check if user is a host
  const userRecord = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true },
  });

  if (userRecord?.role !== "host") {
    return c.json(
      { error: { message: "Only hosts can create sessions", code: "FORBIDDEN" } },
      403
    );
  }

  const data = c.req.valid("json");

  try {
    const session = await prisma.coffeeSession.create({
      data: {
        topic: data.topic,
        description: data.description,
        field: data.field,
        targetLevel: data.targetLevel,
        maxParticipants: data.maxParticipants,
        date: data.date,
        time: data.time,
        duration: data.duration,
        recurring: data.recurring,
        isFree: data.isFree,
        hostId: user.id,
      },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                field: true,
                experience: true,
              },
            },
          },
        },
      },
    });

    return c.json({ data: formatSession(session) }, 201);
  } catch (error) {
    console.error("Error creating session:", error);
    return c.json(
      { error: { message: "Failed to create session", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// PUT /api/coffee-sessions/:id - Update session (host only, own sessions)
coffeeSessionsRouter.put("/:id", requireAuth, zValidator("json", UpdateSessionSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();
  const data = c.req.valid("json");

  try {
    // Check if session exists and user is the host
    const existingSession = await prisma.coffeeSession.findUnique({
      where: { id },
      select: { hostId: true },
    });

    if (!existingSession) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    if (existingSession.hostId !== user.id) {
      return c.json(
        { error: { message: "Only the host can update this session", code: "FORBIDDEN" } },
        403
      );
    }

    // Prepare update data, only including defined fields
    const updateData: any = {};
    if (data.topic !== undefined) updateData.topic = data.topic;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.field !== undefined) updateData.field = data.field;
    if (data.targetLevel !== undefined) updateData.targetLevel = data.targetLevel;
    if (data.maxParticipants !== undefined) updateData.maxParticipants = data.maxParticipants;
    if (data.date !== undefined) updateData.date = data.date;
    if (data.time !== undefined) updateData.time = data.time;
    if (data.duration !== undefined) updateData.duration = data.duration;
    if (data.recurring !== undefined) updateData.recurring = data.recurring;
    if (data.isFree !== undefined) updateData.isFree = data.isFree;

    const updatedSession = await prisma.coffeeSession.update({
      where: { id },
      data: updateData,
      include: {
        host: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                field: true,
                experience: true,
              },
            },
          },
        },
      },
    });

    return c.json({ data: formatSession(updatedSession) });
  } catch (error) {
    console.error("Error updating session:", error);
    return c.json(
      { error: { message: "Failed to update session", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// DELETE /api/coffee-sessions/:id - Delete session (host only, own sessions)
coffeeSessionsRouter.delete("/:id", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();

  try {
    // Check if session exists and user is the host
    const existingSession = await prisma.coffeeSession.findUnique({
      where: { id },
      select: { hostId: true },
    });

    if (!existingSession) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    if (existingSession.hostId !== user.id) {
      return c.json(
        { error: { message: "Only the host can delete this session", code: "FORBIDDEN" } },
        403
      );
    }

    await prisma.coffeeSession.delete({
      where: { id },
    });

    return c.body(null, 204);
  } catch (error) {
    console.error("Error deleting session:", error);
    return c.json(
      { error: { message: "Failed to delete session", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// GET /api/coffee-sessions/my-sessions - Get user's sessions (as host or participant)
coffeeSessionsRouter.get("/my-sessions/all", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  try {
    // Get sessions where user is host or participant
    const sessions = await prisma.coffeeSession.findMany({
      where: {
        OR: [
          { hostId: user.id },
          {
            participants: {
              some: {
                userId: user.id,
                status: { in: ["pending", "approved", "joined", "completed"] },
              },
            },
          },
        ],
      },
      include: {
        host: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
                field: true,
                experience: true,
              },
            },
          },
        },
      },
      orderBy: [{ date: "asc" }, { time: "asc" }],
    });

    const formattedSessions = sessions.map(formatSession);
    return c.json({ data: formattedSessions });
  } catch (error) {
    console.error("Error fetching user sessions:", error);
    return c.json(
      { error: { message: "Failed to fetch user sessions", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// POST /api/coffee-sessions/:id/join - Join session request
coffeeSessionsRouter.post("/:id/join", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();

  try {
    // Check if session exists
    const session = await prisma.coffeeSession.findUnique({
      where: { id },
      include: {
        participants: {
          where: {
            status: { in: ["approved", "joined"] },
          },
        },
      },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    // Check if user is the host
    if (session.hostId === user.id) {
      return c.json(
        { error: { message: "Hosts cannot join their own sessions", code: "FORBIDDEN" } },
        403
      );
    }

    // Check if session is full
    if (session.participants.length >= session.maxParticipants) {
      return c.json(
        { error: { message: "Session is full", code: "SESSION_FULL" } },
        400
      );
    }

    // Check if user already has a participant record
    const existingParticipant = await prisma.sessionParticipant.findUnique({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId: user.id,
        },
      },
    });

    if (existingParticipant) {
      return c.json(
        { error: { message: "You have already requested to join this session", code: "ALREADY_JOINED" } },
        400
      );
    }

    // Create participant record with pending status
    const participant = await prisma.sessionParticipant.create({
      data: {
        sessionId: id,
        userId: user.id,
        status: "pending",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
      },
    });

    // Create notification for host
    await prisma.notification.create({
      data: {
        userId: session.hostId,
        type: "join_request",
        title: "New Join Request",
        message: `${user.name} has requested to join your session "${session.topic}"`,
      },
    });

    return c.json({
      data: {
        id: participant.id,
        userId: participant.userId,
        status: participant.status,
        createdAt: participant.createdAt.toISOString(),
        user: {
          id: participant.user.id,
          name: participant.user.name,
          role: participant.user.role,
          field: participant.user.field,
          experience: participant.user.experience,
        },
      },
    }, 201);
  } catch (error) {
    console.error("Error joining session:", error);
    return c.json(
      { error: { message: "Failed to join session", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// POST /api/coffee-sessions/:id/approve/:userId - Approve participant (host only)
coffeeSessionsRouter.post("/:id/approve/:userId", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id, userId } = c.req.param();

  try {
    // Check if session exists and user is the host
    const session = await prisma.coffeeSession.findUnique({
      where: { id },
      include: {
        participants: {
          where: {
            status: { in: ["approved", "joined"] },
          },
        },
      },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    if (session.hostId !== user.id) {
      return c.json(
        { error: { message: "Only the host can approve participants", code: "FORBIDDEN" } },
        403
      );
    }

    // Check if session is full
    if (session.participants.length >= session.maxParticipants) {
      return c.json(
        { error: { message: "Session is full", code: "SESSION_FULL" } },
        400
      );
    }

    // Find participant record
    const participant = await prisma.sessionParticipant.findUnique({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId: userId,
        },
      },
    });

    if (!participant) {
      return c.json({ error: { message: "Participant not found", code: "NOT_FOUND" } }, 404);
    }

    if (participant.status !== "pending") {
      return c.json(
        { error: { message: "Participant already processed", code: "INVALID_STATUS" } },
        400
      );
    }

    // Update participant status to approved
    const updatedParticipant = await prisma.sessionParticipant.update({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId: userId,
        },
      },
      data: { status: "approved" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            field: true,
            experience: true,
          },
        },
      },
    });

    // Create notification for participant
    await prisma.notification.create({
      data: {
        userId: userId,
        type: "session_approved",
        title: "Join Request Approved",
        message: `Your request to join "${session.topic}" has been approved`,
      },
    });

    return c.json({
      data: {
        id: updatedParticipant.id,
        userId: updatedParticipant.userId,
        status: updatedParticipant.status,
        createdAt: updatedParticipant.createdAt.toISOString(),
        user: {
          id: updatedParticipant.user.id,
          name: updatedParticipant.user.name,
          role: updatedParticipant.user.role,
          field: updatedParticipant.user.field,
          experience: updatedParticipant.user.experience,
        },
      },
    });
  } catch (error) {
    console.error("Error approving participant:", error);
    return c.json(
      { error: { message: "Failed to approve participant", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// POST /api/coffee-sessions/:id/leave - Leave session
coffeeSessionsRouter.post("/:id/leave", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();

  try {
    // Check if session exists
    const session = await prisma.coffeeSession.findUnique({
      where: { id },
      select: { id: true, hostId: true, topic: true },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    // Check if user is the host (hosts cannot leave their own sessions)
    if (session.hostId === user.id) {
      return c.json(
        { error: { message: "Hosts cannot leave their own sessions. Delete the session instead.", code: "FORBIDDEN" } },
        403
      );
    }

    // Find participant record
    const participant = await prisma.sessionParticipant.findUnique({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId: user.id,
        },
      },
    });

    if (!participant) {
      return c.json({ error: { message: "You are not part of this session", code: "NOT_FOUND" } }, 404);
    }

    // Delete participant record
    await prisma.sessionParticipant.delete({
      where: {
        sessionId_userId: {
          sessionId: id,
          userId: user.id,
        },
      },
    });

    // Create notification for host
    await prisma.notification.create({
      data: {
        userId: session.hostId,
        type: "session_left",
        title: "Participant Left",
        message: `${user.name} has left your session "${session.topic}"`,
      },
    });

    return c.body(null, 204);
  } catch (error) {
    console.error("Error leaving session:", error);
    return c.json(
      { error: { message: "Failed to leave session", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

export { coffeeSessionsRouter };
