# Lift Log

A phone-first barbell workout tracker: set up a rotation of workouts, tap a circle when a set is done, and a rest timer starts. It works offline and can be added to the iPhone home screen as its own app.

## Files

- `index.html`: the whole app
- `manifest.webmanifest`, `icons/`: name and home screen icon
- `sw.js`: lets the app open without a connection
- `config.js`: optional email sign-in settings (blank means data stays on the device)
- `supabase-setup.sql`: one-time database setup for email sign-in
- `vendor/supabase.js`: Supabase's browser library, version 2.121.0 (MIT license)

## Email sign-in and syncing (optional)

1. Make a free project at supabase.com.
2. In the project's SQL Editor, run `supabase-setup.sql`.
3. Under Authentication, URL Configuration, set the Site URL to the app's address and add it under Redirect URLs.
4. Put the Project URL and publishable (anon) key in `config.js`.

People sign in with an email and password. Supabase emails a link once to confirm a new account, and for a forgotten password.

Without these steps the app saves everything on the device only.
