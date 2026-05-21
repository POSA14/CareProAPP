// src/supabaseClient.js
// Initialises the Supabase client — one instance for the entire app.
//
// Primary source: REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_ANON_KEY in
// .env.local (local dev) or Vercel environment variables (production).
// If those are missing, falls back to the hardcoded values below — safe
// because the Supabase ANON key is meant to be exposed in browser code
// (security is enforced by Row-Level Security on the database).

import { createClient } from "@supabase/supabase-js";

const FALLBACK_URL =
  "https://futysjoleyyqwrqtmmhp.supabase.co";
const FALLBACK_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1dHlzam9sZXl5cXdycXRtbWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM1OTM0MzQsImV4cCI6MjA4OTE2OTQzNH0.2o6OxXC18bI1MCZt0w_qzWcdzSl3S9Y7VYGn58J1hd0";

const SUPABASE_URL      = process.env.REACT_APP_SUPABASE_URL      || FALLBACK_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || FALLBACK_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
