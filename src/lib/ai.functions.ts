import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runModel, sourceBlock, answerAssistant } from "./ai.server";
import { getScheme } from "./schemes";
import { assistantInputSchema } from "./ai-chat";

const LANG = { en: "English", hi: "Hindi (Devanagari script)", kn: "Kannada (Kannada script)" } as const;
const langSchema = z.enum(["en", "hi", "kn"]);

export const askAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) => assistantInputSchema.parse(d))
  .handler(async ({ data }) => answerAssistant(data));

const planSchema = {
  type: "object",
  additionalProperties: false,
  required: ["overview", "steps", "tips"],
  properties: {
    overview: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "detail", "when"],
        properties: { title: { type: "string" }, detail: { type: "string" }, when: { type: "string" } },
      },
    },
    tips: { type: "array", items: { type: "string" } },
  },
};

export const makePlan = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ schemeId: z.string(), lang: langSchema, profile: z.string().max(1500), haveDocs: z.array(z.string()).max(30), today: z.string() }).parse(d),
  )
  .handler(async ({ data }) => {
    const s = getScheme(data.schemeId);
    if (!s) throw new Error("Scheme not found");
    const missing = s.documents.filter((d) => !data.haveDocs.includes(d));
    const text = await runModel(
      `You are an application-planning agent for Indian government schemes. Build a concrete, dated, step-by-step plan for the citizen to complete this application before the deadline. Include steps to obtain each missing document (which office or portal issues it, e.g. Nadakacheri/Atalji Janasnehi Kendra in Karnataka, Tahsildar, e-District, DigiLocker). 5-8 steps. Do not number step titles. Plain text only, no markdown. Write all text in ${LANG[data.lang]}.`,
      [{ type: "input_text", text: `Today: ${data.today}\nScheme:\n${sourceBlock([s])}\nStudent: ${data.profile}\nDocuments ready: ${data.haveDocs.join(", ") || "none"}\nDocuments missing: ${missing.join(", ") || "none"}` }],
      { name: "application_plan", schema: planSchema },
    );
    return JSON.parse(text) as { overview: string; steps: { title: string; detail: string; when: string }[]; tips: string[] };
  });

const verifySchema = {
  type: "object",
  additionalProperties: false,
  required: ["detectedType", "matchesExpected", "readable", "status", "extracted", "issues"],
  properties: {
    detectedType: { type: "string" },
    matchesExpected: { type: "boolean" },
    readable: { type: "boolean" },
    status: { type: "string", enum: ["complete", "needs_attention", "rejected"] },
    extracted: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["field", "value"], properties: { field: { type: "string" }, value: { type: "string" } } },
    },
    issues: { type: "array", items: { type: "string" } },
  },
};

export const verifyDocument = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      expected: z.string().max(200),
      lang: langSchema,
      image: z.string().startsWith("data:image/").max(8_000_000),
      applicantName: z.string().max(100),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const text = await runModel(
      `You verify Indian government scheme documents from photos. Read (OCR) the document, identify its type, extract key fields (name, document number masked except last 4 digits, issuing authority, issue/expiry date, income or caste where present). Check: is it the expected document, readable, not expired, name matches the applicant, signatures/seals present. This is a preliminary visual check, not official authenticity verification. Status "complete" only if all visible checks pass. Write issues in ${LANG[data.lang]}; keep field names in English.`,
      [
        { type: "input_text", text: `Expected document: ${data.expected}\nApplicant name: ${data.applicantName || "unknown"}` },
        { type: "input_image", image_url: data.image, detail: "auto" },
      ],
      { name: "document_check", schema: verifySchema },
    );
    return JSON.parse(text) as { detectedType: string; matchesExpected: boolean; readable: boolean; status: "complete" | "needs_attention" | "rejected"; extracted: { field: string; value: string }[]; issues: string[] };
  });

