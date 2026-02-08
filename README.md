# Virtual Coffee Chat

A mobile-first application that enables structured, short, group-based professional conversations between experienced professionals (hosts) and beginners or early-career users (participants).

## Features

### For Participants
- Browse and discover upcoming coffee chat sessions
- Filter by field, experience level, and date
- Join sessions (instant or request approval)
- Submit questions before sessions
- Leave feedback and ratings after sessions
- Track upcoming and past sessions

### For Hosts
- Create and schedule coffee chat sessions
- Define topic, experience level, and capacity
- Approve or auto-accept participants
- Host recurring weekly sessions
- Manage session participants
- View aggregated feedback

## Tech Stack

### Backend
- **Runtime**: Bun
- **Framework**: Hono
- **Database**: SQLite with Prisma ORM
- **Authentication**: Better Auth with Email OTP
- **Language**: TypeScript

### Mobile App
- **Framework**: Expo SDK 53 + React Native 0.76.7
- **Routing**: Expo Router with Stack.Protected guards
- **Styling**: NativeWind (Tailwind for React Native)
- **State Management**: React Query + Zustand
- **Icons**: Lucide React Native
- **Animations**: React Native Reanimated v3

## Project Structure

```
.
├── backend/              # Hono API server (port 3000)
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── types.ts      # Shared types and Zod schemas
│   │   ├── auth.ts       # Better Auth configuration
│   │   ├── prisma.ts     # Prisma client
│   │   └── index.ts      # Server entry point
│   └── prisma/
│       ├── schema.prisma # Database schema
│       └── dev.db        # SQLite database
│
└── mobile/               # Expo React Native app (port 8081)
    └── src/
        ├── app/          # Expo Router screens
        │   ├── (app)/    # Protected routes
        │   │   ├── (tabs)/           # Bottom tabs
        │   │   ├── onboarding.tsx    # User profile setup
        │   │   ├── session-details/  # Session details
        │   │   ├── create-session.tsx
        │   │   └── edit-profile.tsx
        │   ├── sign-in.tsx           # Email OTP sign in
        │   └── verify-otp.tsx        # OTP verification
        ├── components/   # Reusable UI components
        └── lib/          # Utilities and API client
            ├── api/      # API hooks and client
            └── auth/     # Auth client and hooks
```

## Getting Started

### Prerequisites
- [Bun](https://bun.sh) installed
- Node.js 18+ (for Expo)
- iOS Simulator (Mac) or Android Emulator

### Backend Setup

```bash
cd backend

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env
# Edit .env and add:
# DATABASE_URL="file:./dev.db"
# BETTER_AUTH_SECRET="<generated-secret>"
# BACKEND_URL="http://localhost:3000"

# Generate Prisma client and push schema
bunx prisma generate
bunx prisma db push

# Start development server
bun run dev
```

The backend will run on http://localhost:3000

### Mobile App Setup

```bash
cd mobile

# Install dependencies
bun install

# Set up environment variables
# Edit .env and ensure:
# EXPO_PUBLIC_BACKEND_URL="http://localhost:3000"

# Start Expo development server
bun start
```

Press `i` for iOS simulator or `a` for Android emulator.

## API Endpoints

### Authentication
- `POST /api/auth/email-otp/send-verification-otp` - Send OTP
- `POST /api/auth/sign-in/email-otp` - Verify OTP and sign in
- `POST /api/auth/sign-out` - Sign out
- `GET /api/auth/session` - Get current session

### Users
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile
- `PUT /api/users/me/role` - Update user role

### Coffee Sessions
- `GET /api/coffee-sessions` - List sessions (with filters)
- `GET /api/coffee-sessions/:id` - Get session details
- `POST /api/coffee-sessions` - Create session (host only)
- `PUT /api/coffee-sessions/:id` - Update session (host only)
- `DELETE /api/coffee-sessions/:id` - Delete session (host only)
- `GET /api/coffee-sessions/my-sessions/all` - Get user's sessions
- `POST /api/coffee-sessions/:id/join` - Join session
- `POST /api/coffee-sessions/:id/approve/:userId` - Approve participant
- `POST /api/coffee-sessions/:id/leave` - Leave session

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/session/:sessionId` - Get feedback (host only)

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

## Database Schema

Key models:
- **User**: Profile info, role (participant/host), field, experience
- **CoffeeSession**: Topic, description, host, schedule, capacity
- **SessionParticipant**: Join requests and approvals
- **SessionFeedback**: Ratings and comments
- **Notification**: System notifications and reminders

## Authentication Flow

1. User enters email on sign-in screen
2. Backend sends 6-digit OTP via Vibecode SMTP service
3. User verifies OTP
4. On first sign-in, user completes onboarding (role, profile info)
5. Session stored securely with Better Auth

## Design Principles

- **Mobile-first**: Designed for iOS Human Interface Guidelines
- **Professional**: Clean, modern interface with warm amber/orange theme
- **Accessible**: Proper touch targets, contrast, and SafeArea handling
- **Performant**: Optimized with React Query caching and Zustand state

## Non-Goals (Not in MVP)

- Live audio/video during sessions
- 1-on-1 private messaging
- Social feed or posting
- Random matching
- Payment processing

## Contributing

This is a private project. For questions or issues, contact the maintainers.

## License

All rights reserved.
