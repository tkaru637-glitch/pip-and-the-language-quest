import { createServerFn } from "@tanstack/react-start";
import { tutorInput } from "./tutor";
import { askTutor } from "./tutor.server";

/** Pip's AI helper: checks a learner's English and explains the correction. */
export const checkEnglish = createServerFn({ method: "POST" })
  .inputValidator((d) => tutorInput.parse(d))
  .handler(async ({ data }) => askTutor(data));
