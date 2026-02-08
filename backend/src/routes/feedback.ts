import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { CreateFeedbackSchema, type SessionFeedback } from "../types";

type Variables = {
  user: { id: string; email: string; name: string } | null;
  session: any;
};

const feedbackRouter = new Hono<{ Variables: Variables }>();

// Middleware to require authentication
const requireAuth = async (c: any, next: any) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  await next();
};

// POST /api/feedback - Submit feedback after session
feedbackRouter.post("/", requireAuth, zValidator("json", CreateFeedbackSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const data = c.req.valid("json");

  try {
    // Check if session exists
    const session = await prisma.coffeeSession.findUnique({
      where: { id: data.sessionId },
      include: {
        participants: true,
      },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    // Check if user was part of the session (as host or participant)
    const wasHost = session.hostId === user.id;
    const wasParticipant = session.participants.some(
      (p) => p.userId === user.id && (p.status === "approved" || p.status === "joined" || p.status === "completed")
    );

    if (!wasHost && !wasParticipant) {
      return c.json(
        { error: { message: "You must be part of the session to submit feedback", code: "FORBIDDEN" } },
        403
      );
    }

    // Check if feedback recipient was part of the session
    const recipientWasHost = session.hostId === data.toId;
    const recipientWasParticipant = session.participants.some(
      (p) => p.userId === data.toId && (p.status === "approved" || p.status === "joined" || p.status === "completed")
    );

    if (!recipientWasHost && !recipientWasParticipant) {
      return c.json(
        { error: { message: "Feedback recipient was not part of this session", code: "INVALID_RECIPIENT" } },
        400
      );
    }

    // Check if user is not giving feedback to themselves
    if (user.id === data.toId) {
      return c.json(
        { error: { message: "You cannot give feedback to yourself", code: "INVALID_RECIPIENT" } },
        400
      );
    }

    // Check if feedback already exists
    const existingFeedback = await prisma.sessionFeedback.findUnique({
      where: {
        sessionId_fromId_toId: {
          sessionId: data.sessionId,
          fromId: user.id,
          toId: data.toId,
        },
      },
    });

    if (existingFeedback) {
      return c.json(
        { error: { message: "You have already submitted feedback for this user in this session", code: "ALREADY_EXISTS" } },
        400
      );
    }

    // Create feedback
    const feedback = await prisma.sessionFeedback.create({
      data: {
        sessionId: data.sessionId,
        fromId: user.id,
        toId: data.toId,
        rating: data.rating,
        comment: data.comment,
      },
      include: {
        from: {
          select: {
            id: true,
            name: true,
          },
        },
        to: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const formattedFeedback: SessionFeedback = {
      id: feedback.id,
      rating: feedback.rating,
      comment: feedback.comment,
      createdAt: feedback.createdAt.toISOString(),
      from: {
        id: feedback.from.id,
        name: feedback.from.name,
      },
      to: {
        id: feedback.to.id,
        name: feedback.to.name,
      },
    };

    // Create notification for recipient
    await prisma.notification.create({
      data: {
        userId: data.toId,
        type: "feedback_received",
        title: "New Feedback",
        message: `${user.name} has left feedback for you`,
      },
    });

    return c.json({ data: formattedFeedback }, 201);
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return c.json(
      { error: { message: "Failed to submit feedback", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// GET /api/feedback/session/:sessionId - Get feedback for a session (host only)
feedbackRouter.get("/session/:sessionId", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { sessionId } = c.req.param();

  try {
    // Check if session exists and user is the host
    const session = await prisma.coffeeSession.findUnique({
      where: { id: sessionId },
      select: { hostId: true },
    });

    if (!session) {
      return c.json({ error: { message: "Session not found", code: "NOT_FOUND" } }, 404);
    }

    if (session.hostId !== user.id) {
      return c.json(
        { error: { message: "Only the host can view all feedback for this session", code: "FORBIDDEN" } },
        403
      );
    }

    // Get all feedback for the session
    const feedbackList = await prisma.sessionFeedback.findMany({
      where: { sessionId },
      include: {
        from: {
          select: {
            id: true,
            name: true,
          },
        },
        to: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formattedFeedback: SessionFeedback[] = feedbackList.map((fb) => ({
      id: fb.id,
      rating: fb.rating,
      comment: fb.comment,
      createdAt: fb.createdAt.toISOString(),
      from: {
        id: fb.from.id,
        name: fb.from.name,
      },
      to: {
        id: fb.to.id,
        name: fb.to.name,
      },
    }));

    return c.json({ data: formattedFeedback });
  } catch (error) {
    console.error("Error fetching session feedback:", error);
    return c.json(
      { error: { message: "Failed to fetch session feedback", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

export { feedbackRouter };
