import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sjuhzowfygunkofgivot.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqdWh6b3dmeWd1bmtvZmdpdm90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxNTczMjUsImV4cCI6MjA5MzczMzMyNX0.CtwF5g65y5SMPa3IVzMNb8DMS2tZZrTJ7otgeNrmEtM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

// Single-user app — hardcoded profile ID, no auth flow
export const PROFILE_ID = 'veekash-arise-001';
