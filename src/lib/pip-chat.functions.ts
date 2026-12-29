import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { chatFormSchema, validatePipFile } from "./pip-chat";
import { sendPipMessage, clearPipConversation } from "./pip-chat.server";
export const sendPipChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value: FormData) => {
    if (!(value instanceof FormData)) throw new Error("Invalid message.");
    const parsed = chatFormSchema.parse(Object.fromEntries(value.entries()));
    const file = value.get("file");
    if (file instanceof File && file.size) { validatePipFile(file.name, file.size); return { ...parsed, file }; }
    return { ...parsed, file: null };
  })
  .handler(async ({ data, context }) => sendPipMessage(context.supabase, context.userId, data));
export const clearPipChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => clearPipConversation(context.supabase, context.userId, data.id));
