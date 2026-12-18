import { z } from "zod";

/** What the learner sends to Pip's AI helper. Short limits keep it to one sentence at a time. */
export const tutorInput = z.object({
  mode: z.enum(["free", "speak", "explain"]),
  text: z.string().trim().min(1).max(300),
  lang: z.enum(["hi", "mr"]),
  target: z.string().trim().max(200).optional(),
  question: z.string().trim().max(300).optional(),
});
export type TutorInput = z.infer<typeof tutorInput>;
export type TutorResult = { ok: boolean; corrected: string; tip: string; tipLocal: string } | { error: string };
