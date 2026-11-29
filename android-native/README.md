# Boya Study — native Android client

This directory contains the Kotlin + Jetpack Compose Android implementation. It is separate from the existing GitHub Pages website and previous Capacitor build.

## Current milestone

- Native Android activity and Compose UI.
- Native sign-in and sign-up using the existing Supabase project.
- Preserves the existing username convention (username@example.com) and username / full_name user metadata.
- Uses the same Supabase project and publishable client key; no database migrations or user-data changes.
- A GitHub Actions workflow builds a debug preview APK.

## Not yet ported

The native dashboard is currently a shell. The 30 lesson catalogue, progress/favorites/review tables, dictionary, exams, speaking and listening exercises still need to be ported and verified before this preview can replace the existing app. The old website and its deployment workflow remain unchanged.

## Build

From this directory, run gradle :app:assembleDebug with JDK 17 and Gradle 8.13.
