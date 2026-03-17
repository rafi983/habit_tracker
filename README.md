# HabitWait - Ultimate Habit Tracker
A beautiful and highly extended habit tracker built with Next.js 15+, Supabase, and Shadcn UI.

## Features

- ?? **Daily Tracking**: Flexible habit schedules (Daily, Weekly, Custom).
- ?? **Deep Analytics**: Activity heatmaps, streaks, and completion rates.
- ?? **Gamification**: XP system, levels, and badges (Foundation layer).
- ?? **Dark Mode**: Fully supported beautiful dark/light themes.
- ?? **Responsive**: Mobile-first design.
- ? **Local First**: Instant interactions with optimistic UI.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```
### 2. Set Up Supabase (Backend)

1. Create a project at [supabase.com](https://supabase.com).
2. Go to the SQL Editor and run the migration content from `supabase/migrations/20240317000000_initial_schema.sql`.
3. Get your API keys from Project Settings > API.

### 3. Environment Variables
Create a `.env.local` file in the root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```
### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the app.
## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Shadcn UI
- **State**: Zustand (Local) + React Query (Server state ready)
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Charts**: Recharts

## Data Model

- **Habits**: Defined tasks with frequency rules.
- **Logs**: Daily completion records.
- **Users**: Extended profiles with gamification stats.

Enjoy building your habits!
