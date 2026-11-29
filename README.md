# Boya Study Platform

Russian-language interactive Chinese beginner course, designed around the public table of contents of **Boya Chinese · Elementary 1, third edition**.

## Current learning features
- Public landing page and responsive lesson library
- 30 themed lessons in the order of the third-edition table of contents
- Newly written beginner dialogues, vocabulary entries with pinyin and Russian meanings, grammar notes, and one self-check question per lesson
- Browser Mandarin speech synthesis for dialogue and vocabulary
- Vocabulary flashcards drawn from the course word lists
- Supabase email/password sign-up and sign-in
- Per-user lesson completion and favorites, protected by Row Level Security

## Important content note
The lesson sequence follows the publicly listed contents of the referenced book. The dialogues, explanations, vocabulary examples, and exercises on this site are original study materials; they are not scans, copied textbook passages, or the publisher's recordings. Lesson 21 uses a neutral original topic for quantity and the particle 了. Browser speech is synthetic and is not the official audio.

## Run locally
1. Install Node.js.
2. Copy `.env.example` to `.env.local`.
3. Install dependencies: `npm install`.
4. Run the app: `npm run dev`.

The app expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put a Supabase secret or service-role key in frontend code or a public repository.

## Backend and privacy
The app uses a separate Supabase project for authentication and user progress. Each account's progress and favorites are scoped to that user through RLS. Set the production site URL in Supabase Auth URL Configuration so email confirmation links return to the deployed site.

## Next improvements
- Add pinyin and Russian line-by-line translations to all dialogue turns.
- Expand each lesson with more graded listening, reading, writing, and grammar exercises.
- Add a spaced-repetition review interface and richer progress reports.
- Add recorded audio only when it is original or properly licensed.

Only publish textbook pages, recordings, or other protected materials when you have permission to use them.
