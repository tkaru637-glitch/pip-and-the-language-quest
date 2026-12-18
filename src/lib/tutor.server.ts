import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { TutorInput, TutorResult } from "./tutor";

const SYSTEM = `You are Pip, a kind English teacher bird for children and beginners in India who speak Hindi or Marathi.
Use very simple words and short sentences. Always be warm and encouraging. Never discuss anything unsafe or unrelated to learning English; gently bring the learner back to English practice.
Reply only with the JSON object asked for.
Fields:
- ok: true or false, as the task says.
- corrected: the correct English sentence (or the right answer). If the learner was already right, repeat their sentence with proper capitals and punctuation.
- tip: one or two short, simple English sentences for the learner. Say what was wrong and how to fix it, or praise them if it was right.
- tipLocal: the same tip in the learner's language, written in Devanagari script.`;

function task(d: TutorInput): string {
  const lang = d.lang === "hi" ? "Hindi" : "Marathi";
  if (d.mode === "speak")
    return `Learner's language: ${lang}.\nTask: The learner had to SAY this sentence aloud: "${d.target ?? ""}".\nA speech recogniser wrote down what it heard: "${d.text}".\nSpeech recognisers misspell names and similar-sounding words. Set ok to true if the learner most likely said the sentence (same words in the same order, allowing spelling or sound-alike slips, contractions, and small filler words). Set ok to false if words are missing, different or in the wrong order. corrected is the target sentence. In tip, say which word to practise if ok is false.`;
  if (d.mode === "explain")
    return `Learner's language: ${lang}.\nTask: In a lesson the learner saw: "${d.question ?? ""}".\nThe learner answered: "${d.text}".\nThe right answer is: "${d.target ?? ""}".\nSet ok to false. corrected is the right answer. In tip, explain simply why the right answer is right and why the learner's answer does not fit.`;
  return `Learner's language: ${lang}.\nTask: The learner wrote or said this while practising English: "${d.text}".\nIf it is an English sentence, check its grammar, spelling and word choice. Set ok to true only if it is correct, natural English. corrected is the correct sentence.\nIf it is a question about English (in any language), set ok to true, put a short example sentence in corrected, and answer the question in tip.\nIf it is written in Hindi or Marathi, set ok to true, put the English translation in corrected, and explain it in tip.`;
}

export async function askTutor(d: TutorInput): Promise<TutorResult> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: SYSTEM,
      input: task(d),
      text: {
        format: {
          type: "json_schema", name: "tutor_reply", strict: true,
          schema: {
            type: "object", additionalProperties: false,
            required: ["ok", "corrected", "tip", "tipLocal"],
            properties: { ok: { type: "boolean" }, corrected: { type: "string" }, tip: { type: "string" }, tipLocal: { type: "string" } },
          },
        },
      },
    });
    let text = "";
    for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
    const r = JSON.parse(text) as { ok?: unknown; corrected?: unknown; tip?: unknown; tipLocal?: unknown };
    if (typeof r.ok !== "boolean" || typeof r.corrected !== "string" || typeof r.tip !== "string" || typeof r.tipLocal !== "string") throw new Error("Unexpected tutor reply");
    return { ok: r.ok, corrected: r.corrected, tip: r.tip, tipLocal: r.tipLocal };
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("tutor gateway error", e.code, e.httpStatus, e.ids);
      if (e.httpStatus === 402) return { error: "Pip’s AI helper is out of credits right now. Please try again later." };
      if (e.httpStatus === 429) return { error: "Pip is helping many learners right now. Please try again in a minute." };
    } else console.error("tutor error", e);
    return { error: "Pip could not check that just now. Please try again." };
  }
}
