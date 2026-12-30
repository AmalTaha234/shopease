// The ONE Supabase client for the whole app.
// Only VITE_ variables reach the browser: the URL and the public anon key. Row Level Security
// in the database decides what this key may read or change.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;
