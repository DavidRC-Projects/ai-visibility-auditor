import { z } from "zod";

export const freeScanFormSchema = z.object({
  businessName: z.string().trim().min(1, "Business name is required").max(200),
  website: z.string().trim().min(1, "Website URL is required").max(2048),
  industry: z.string().trim().min(1, "Industry is required").max(120),
  location: z.string().trim().min(1, "Location is required").max(200),
  email: z.string().trim().email("Enter a valid email address").max(320),
  serviceFocus: z.string().trim().max(500).optional(),
});

export type FreeScanFormInput = z.infer<typeof freeScanFormSchema>;