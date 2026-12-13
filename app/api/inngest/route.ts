import { serve } from "inngest/next";

import { inngest } from "@/src/lib/inngest/client";
import { inngestFunctions } from "@/src/lib/inngest/functions";

/** Inngest worker HTTP target on Vercel (longer runs than inline `after()`). */
export const maxDuration = 300;

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: inngestFunctions,
});