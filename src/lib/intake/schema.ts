import { z } from "zod";

export const intakeFormSchema = z.object({
  businessName: z.string().trim().min(1, "Business name is required").max(200),
  website: z.string().trim().min(1, "Website URL is required").max(2048),
  industry: z.string().trim().min(1, "Industry is required").max(120),
  location: z.string().trim().min(1, "Location is required").max(200),
  email: z.string().trim().email("Enter a valid email address").max(320),
  serviceFocus: z.string().trim().max(500).optional(),
  confirmDomainRedirect: z.boolean().optional(),
  confirmedFinalUrl: z.string().url().optional(),
  freeScanId: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    z.string().uuid("Invalid free scan reference").optional(),
  ),
});

export type IntakeFormInput = z.infer<typeof intakeFormSchema>;