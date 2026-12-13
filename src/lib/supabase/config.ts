import { getRequiredEnv } from "./env";

export const supabaseUrl = getRequiredEnv(
  "NEXT_PUBLIC_SUPABASE_URL",
);

export const supabasePublishableKey = getRequiredEnv(
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
);

  