import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jasrphiflwwvwnmkzrhp.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_Jn9LpAVLYHqnhXWmqLEgLw_szXj1aV6";

export const supabase = createClient(supabaseUrl, supabaseKey);