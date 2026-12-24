# YouTube Clone (Expo + Supabase)

A cross-platform YouTube clone built with **Expo**, **Expo Router**, and **Supabase** for authentication, database storage, and video streaming.

## Features

- **Home Feed & Watch Page:** Browse uploaded videos and play them on `/watch/[id]`
- **Shorts & Subscriptions:** Dedicated tabs for short-form content and subscribed creators
- **Video Upload:** Upload video files to Supabase Storage and store metadata in PostgreSQL
- **Search & History:** Search videos and track watch history
- **Profile Tab:** Manage user account and uploaded content

## Tech Stack

- **Frontend:** React Native, Expo, Expo Router, TypeScript / JavaScript
- **Backend / BaaS:** Supabase (Auth, Postgres Database, Storage)
- **Runtime (Dev):** Node.js, Expo Go / Web

## Project Structure

```text
youtube-clone/
├── lib/
│   └── supabase.js
└── src/
    └── app/
        ├── (tabs)/
        │   ├── _layout.tsx
        │   ├── index.tsx
        │   ├── profile.tsx
        │   ├── shorts.tsx
        │   ├── subscriptions.tsx
        │   └── upload.tsx
        ├── history.tsx
        ├── search.tsx
        └── watch/
            └── [id].tsx
```

## Environment Variables

Create a `.env` file in the project root (do **not** commit it to GitHub):

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure Supabase**
   - Create a project on [Supabase](https://supabase.com)
   - Create the `videos` table and a Storage bucket for video files
   - Add your project URL and anon key to `.env`

3. **Start the app**

   ```bash
   npx expo start
   ```

## Notes on Video Playback

- Prefer **MP4 (H.264 + AAC)** with `faststart` metadata for smooth browser/mobile streaming.
- Ensure the Supabase Storage bucket has proper public/signed read access and CORS headers configured.

## License

MIT
