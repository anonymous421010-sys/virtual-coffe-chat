import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../prisma";
import { UpdateProfileSchema, UpdateRoleSchema, type UserProfile } from "../types";

type Variables = {
  user: { id: string; email: string; name: string } | null;
  session: any;
};

const usersRouter = new Hono<{ Variables: Variables }>();

// Middleware to require authentication
const requireAuth = async (c: any, next: any) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }
  await next();
};

// GET /api/users/me - Get current user profile
usersRouter.get("/me", requireAuth, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  try {
    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        field: true,
        experience: true,
        bio: true,
        linkedInUrl: true,
        expertise: true,
        createdAt: true,
      },
    });

    if (!profile) {
      return c.json({ error: { message: "User not found", code: "NOT_FOUND" } }, 404);
    }

    const userProfile: UserProfile = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      field: profile.field,
      experience: profile.experience,
      bio: profile.bio,
      linkedInUrl: profile.linkedInUrl,
      expertise: profile.expertise,
      createdAt: profile.createdAt.toISOString(),
    };

    return c.json({ data: userProfile });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return c.json(
      { error: { message: "Failed to fetch user profile", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// PUT /api/users/me - Update user profile
usersRouter.put("/me", requireAuth, zValidator("json", UpdateProfileSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const data = c.req.valid("json");

  try {
    // Prepare update data, only including defined fields
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.field !== undefined) updateData.field = data.field;
    if (data.experience !== undefined) updateData.experience = data.experience;
    if (data.linkedInUrl !== undefined) updateData.linkedInUrl = data.linkedInUrl || null;
    if (data.expertise !== undefined) updateData.expertise = data.expertise;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        field: true,
        experience: true,
        bio: true,
        linkedInUrl: true,
        expertise: true,
        createdAt: true,
      },
    });

    const userProfile: UserProfile = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      field: updatedUser.field,
      experience: updatedUser.experience,
      bio: updatedUser.bio,
      linkedInUrl: updatedUser.linkedInUrl,
      expertise: updatedUser.expertise,
      createdAt: updatedUser.createdAt.toISOString(),
    };

    return c.json({ data: userProfile });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return c.json(
      { error: { message: "Failed to update user profile", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

// PUT /api/users/me/role - Update user role
usersRouter.put("/me/role", requireAuth, zValidator("json", UpdateRoleSchema), async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: { message: "Unauthorized", code: "UNAUTHORIZED" } }, 401);
  }

  const { role } = c.req.valid("json");

  try {
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        field: true,
        experience: true,
        bio: true,
        linkedInUrl: true,
        expertise: true,
        createdAt: true,
      },
    });

    const userProfile: UserProfile = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      field: updatedUser.field,
      experience: updatedUser.experience,
      bio: updatedUser.bio,
      linkedInUrl: updatedUser.linkedInUrl,
      expertise: updatedUser.expertise,
      createdAt: updatedUser.createdAt.toISOString(),
    };

    return c.json({ data: userProfile });
  } catch (error) {
    console.error("Error updating user role:", error);
    return c.json(
      { error: { message: "Failed to update user role", code: "INTERNAL_ERROR" } },
      500
    );
  }
});

export { usersRouter };
