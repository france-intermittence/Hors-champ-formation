import { z } from "zod";
import { fieldError, type LeadField } from "@/lib/validation/fields";

const field = (name: LeadField, max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .superRefine((value, ctx) => {
      const message = fieldError(name, value);
      if (message) ctx.addIssue({ code: "custom", message });
    });

export const leadSchema = z.object({
  lastname: field("lastname", 200),
  firstname: field("firstname", 200),
  email: field("email", 320),
  phone: field("phone", 50),
  profile: field("profile", 200),
  formation: field("formation", 200),
  // Seul champ facultatif.
  message: z.string().trim().max(5000).optional(),
  consent: z.union([z.literal("on"), z.literal("true"), z.literal(true)]),
  // Champ honeypot : doit rester vide. Les vrais visiteurs ne le voient/remplissent jamais.
  website: z.string().max(200).optional().or(z.literal("")),
});

export type LeadInput = z.infer<typeof leadSchema>;
