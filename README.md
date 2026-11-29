# Boya Study Platform

Russian-language beginner Chinese study platform aligned with the public table of contents of **Boya Chinese · Elementary 1, third edition**.

## Current features

- Public responsive landing page and course overview.
- 30 lessons in the order of the book's public contents.
- Original beginner dialogues with Russian translations, pinyin, vocabulary, short grammar notes, and a self-check question.
- Mandarin pronunciation through the browser's built-in speech synthesis.
- Vocabulary flashcards.
- Sign-up and sign-in with Supabase Auth.
- Per-account lesson completion and favorites.
- Spaced-repetition review queue with four ratings (again, hard, good, easy).
- User progress, favorites, and review schedule protected by Supabase Row Level Security.

## Content and audio

The lesson sequence follows the publicly listed contents of the referenced book. Dialogues, explanations, vocabulary examples, and exercises are original study materials—not scans or copied textbook passages. Lesson 21 uses a neutral original topic to teach quantity and the particle 了. Pronunciation is synthetic browser speech, not the publisher's official recordings.

## Current scope and known limitations

This is a first complete course draft, not a replacement for the textbook. Each lesson currently has one self-check question rather than a full exam bank. Russian translations and explanations should be reviewed by a qualified Chinese teacher before being used as formal curriculum. Speech quality and available voices depend on the visitor's browser and operating system. There is no official recorded audio.

The sign-in gate is a user-interface flow; lesson content is bundled in the public frontend and should not be treated as confidential or DRM-protected. Supabase RLS isolates personal progress data between accounts.

## Run locally

1. Install Node.js.
2. Create a local environment file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Install dependencies: `npm install`.
4. Start the development server: `npm run dev`.

Never put a Supabase secret or service-role key in frontend code or a public repository.

## Backend and privacy

The app uses a dedicated Supabase project for authentication and user progress. User progress, favorites, and review scheduling are scoped to the signed-in user through RLS. Configure the production site URL and allowed redirect URLs in Supabase Auth settings so email confirmation links return to the deployed site.

Only publish textbook pages, recordings, or other protected materials when you have permission to use them.
