import { Hono } from "hono";
import { prisma } from "../prisma";
import type { Notification } from "../types";

type Variables = {
  user: { id: string; email: string; name: string } | null;
  session: any;
};

const notificationsRouter = new Hono<{ Variables: Variables }>();

// Middleware to require authentication
const requireAuth = async (c: any, next: any) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  await next();
};

// GET /api/notifications - Get user notifications
notificationsRouter.get("/", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    const formattedNotifications: Notification[] = notifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    }));

    return c.json({ data: formattedNotifications });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return c.json(
      { error: { message: "Failed to fetch notifications", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// PUT /api/notifications/:id/read - Mark notification as read
notificationsRouter.put("/:id/read", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();

  try {
    // Check if notification exists and belongs to the user
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return c.json({ error: { message: "Notification not found", code: "NOT_FOUND" } }, 404);
    }

    if (notification.userId !== user.id) {
      return c.json(
        { error: { message: "You can only mark your own notifications as read", code: "FORBIDDEN" } },
        403
      );
    }

    // Update notification
    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });

    const formattedNotification: Notification = {
      id: updatedNotification.id,
      type: updatedNotification.type,
      title: updatedNotification.title,
      message: updatedNotification.message,
      read: updatedNotification.read,
      createdAt: updatedNotification.createdAt.toISOString(),
    };

    return c.json({ data: formattedNotification });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return c.json(
      { error: { message: "Failed to mark notification as read", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// DELETE /api/notifications/:id - Delete notification
notificationsRouter.delete("/:id", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { id } = c.req.param();

  try {
    // Check if notification exists and belongs to the user
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return c.json({ error: { message: "Notification not found", code: "NOT_FOUND" } }, 404);
    }

    if (notification.userId !== user.id) {
      return c.json(
        { error: { message: "You can only delete your own notifications", code: "FORBIDDEN" } },
        403
      );
    }

    // Delete notification
    await prisma.notification.delete({
      where: { id },
    });

    return c.body(null, 204);
  } catch (error) {
    console.error("Error deleting notification:", error);
    return c.json(
      { error: { message: "Failed to delete notification", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

export { notificationsRouter };
