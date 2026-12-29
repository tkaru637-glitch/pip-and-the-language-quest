import { z } from "zod";
export const chatLanguage = z.enum(["en", "hi", "mr", "ko", "es", "fr"]);
export const MAX_FILE_SIZE = 2 * 1024 * 1024;
export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};
export function validatePipFile(name: string, size: number): string {
  const type = FILE_TYPES[name.split(".").pop()?.toLowerCase() ?? ""];
  if (!type) throw new Error("Choose a PDF, DOCX, TXT, PNG, JPEG or WebP file.");
  if (size < 1 || size > MAX_FILE_SIZE) throw new Error("Choose a non-empty file no larger than 2 MB.");
  return type;
}
export const attachmentSchema = z.object({ name: z.string(), path: z.string(), type: z.string(), text: z.string().optional() });
export type PipAttachment = z.infer<typeof attachmentSchema>;
export const messageSchema = z.object({ id: z.string(), role: z.enum(["user", "assistant"]), content: z.string(), attachment: attachmentSchema.nullable(), created_at: z.string() });
export type PipMessage = z.infer<typeof messageSchema>;
export const chatFormSchema = z.object({ conversationId: z.string().uuid(), text: z.string().trim().min(1).max(3000), language: chatLanguage, consent: z.literal("yes") });
