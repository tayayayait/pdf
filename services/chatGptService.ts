import { AnalysisResult } from "../types";
import { ANALYSIS_TEXT_FORMAT, SYSTEM_INSTRUCTION } from "../constants";

const API_URL = "https://api.openai.com/v1/responses";

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const getResponseText = (body: any): string => {
  if (!body) return "";

  if (typeof body.output_text === "string") {
    return body.output_text;
  }

  if (Array.isArray(body.output_text)) {
    return body.output_text.filter(Boolean).join("\n");
  }

  const texts: string[] = [];
  for (const item of body.output ?? []) {
    for (const chunk of item.content ?? []) {
      if (chunk.type === "output_text" && typeof chunk.text === "string") {
        texts.push(chunk.text);
      }
    }
  }

  return texts.join("\n");
};

export class ChatGPTService {
  /**
   * Analyzes a PDF document provided as a Base64 string.
   */
  static async analyzeDocument(base64Data: string, mimeType: string = "application/pdf"): Promise<AnalysisResult> {
    if (!OPENAI_API_KEY) {
      throw new Error("VITE_OPENAI_API_KEY is required in the environment.");
    }

    const fileDataUrl = base64Data.startsWith("data:")
      ? base64Data
      : `data:${mimeType};base64,${base64Data}`;

    const payload = {
      model: "gpt-4o-mini-2024-07-18",
      temperature: 0.1,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: SYSTEM_INSTRUCTION.trim()
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_file",
              filename: "document.pdf",
              file_data: fileDataUrl
            },
            {
              type: "input_text",
              text: "첨부한 문서를 분류하고, 요청한 스키마 형태의 JSON을 반환해 주세요."
            }
          ]
        }
      ],
      text: {
        format: ANALYSIS_TEXT_FORMAT
      }
    };

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`OpenAI Responses API error (${response.status}): ${body}`);
    }

    const data = await response.json();
    const rawOutput = getResponseText(data);

    if (!rawOutput) {
      throw new Error("ChatGPT 응답에서 JSON 출력이 반환되지 않았습니다.");
    }

    return JSON.parse(rawOutput) as AnalysisResult;
  }
}
