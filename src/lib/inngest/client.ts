import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "ai-visibility-auditor",
  eventKey: process.env.INNGEST_EVENT_KEY,
});