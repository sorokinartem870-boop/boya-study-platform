# Boya Study Platform

Responsive Russian-language starter for a Chinese-learning platform.

## Connected features
- Public landing page, lesson library, and vocabulary flashcards
- Supabase email/password sign-up and sign-in
- Per-user lesson progress and vocabulary favorites
- Database tables for published lessons, flashcards, progress, favorites, and spaced-review scheduling
- Row Level Security (RLS): each signed-in user can access only their own progress, favorites, and review schedule
- Browser speech synthesis for Mandarin pronunciation when supported

## Run locally
1. Install Node.js.
2. Copy `.env.example` to `.env.local`.
3. Install dependencies: `npm install`.
4. Run the app: `npm run dev`.

The Supabase project URL and publishable key are safe to expose in the browser. Never put a Supabase secret or service-role key in frontend code or a public repository.

## Supabase project
The separate project is `boya-study-platform` in the EU region. Its schema and starter sample content are created through migrations. The current lesson titles and vocabulary are placeholders, not a verified transcription of any textbook.

## Still to finish
- Add the exact lesson structure after confirming the textbook edition and table of contents.
- Add original or properly licensed exercises and recorded audio. Browser speech is synthetic and is not textbook audio.
- Add the spaced-review interface; the database table is ready.
- Set the production site URL in Supabase Auth URL Configuration after deployment.

Only publish textbook pages, recordings, or other materials when you have permission to use them.
