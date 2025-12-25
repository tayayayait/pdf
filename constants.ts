export const APP_NAME = "DocuMind";
export const APP_DESCRIPTION = "지능형 문서 분류 및 데이터 추출 시스템";

// Field Labels for UI Display
export const FIELD_LABELS: Record<string, string> = {
  invoiceNumber: "청구서/승인 번호",
  totalAmount: "총 금액",
  currency: "통화",
  vendorName: "공급자/상호",
  invoiceDate: "청구/작성 일자",
  contractId: "계약 번호",
  parties: "계약 당사자",
  effectiveDate: "계약 시작일",
  expirationDate: "계약 종료일",
  contractValue: "계약 규모",
  title: "문서 제목",
  author: "작성자/기관",
  publicationDate: "발행일",
  summary: "요약",
  keywords: "핵심 키워드"
};

// Define the schema used by the ChatGPT response format
export const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    documentType: {
      type: "string",
      enum: ["INVOICE", "CONTRACT", "TECHNICAL_REPORT", "UNKNOWN"],
      description: "Categorized document type predicted by ChatGPT."
    },
    confidence: {
      type: "number",
      description: "Confidence score for the classification (0-1)."
    },
    reasoning: {
      type: "string",
      description: "Short rationale for the predicted document classification."
    },
    extractedData: {
      type: "object",
      description: "Structured data tokens extracted from the document.",
      additionalProperties: false,
      properties: {
        invoiceNumber: { type: ["string", "null"], description: "Identifier found on an invoice or approval document." },
        totalAmount: { type: ["number", "null"], description: "Total amount or value mentioned in the document." },
        currency: { type: ["string", "null"], description: "Currency code referenced in the document (e.g., KRW, USD)." },
        vendorName: { type: ["string", "null"], description: "Supplier, vendor, or counterparty name." },
        invoiceDate: { type: ["string", "null"], description: "Issue or request date (YYYY-MM-DD) for financial documents." },
        contractId: { type: ["string", "null"], description: "Contract or agreement identifier." },
        parties: {
          type: ["array", "null"],
          items: { type: "string" },
          description: "Involved parties named on the contract document."
        },
        effectiveDate: { type: ["string", "null"], description: "Contract effective date (YYYY-MM-DD)." },
        expirationDate: { type: ["string", "null"], description: "Contract expiration date (YYYY-MM-DD)." },
        contractValue: { type: ["number", "null"], description: "Contract total value or amount." },
        title: { type: ["string", "null"], description: "Document title or headline." },
        author: { type: ["string", "null"], description: "Document author or publishing organization." },
        publicationDate: { type: ["string", "null"], description: "Publication or release date (YYYY-MM-DD)." },
        summary: { type: ["string", "null"], description: "Short summary of document contents." },
        keywords: {
          type: ["array", "null"],
          items: { type: "string" },
          description: "Highlight keywords or topics detected in the document."
        }
      },
      required: [
        "invoiceNumber",
        "totalAmount",
        "currency",
        "vendorName",
        "invoiceDate",
        "contractId",
        "parties",
        "effectiveDate",
        "expirationDate",
        "contractValue",
        "title",
        "author",
        "publicationDate",
        "summary",
        "keywords"
      ]
    }
  },
  required: ["documentType", "confidence", "reasoning", "extractedData"],
  additionalProperties: false
};

export const ANALYSIS_TEXT_FORMAT = {
  type: "json_schema",
  name: "document_analysis",
  strict: true,
  description: "Structured response schema for DocuMind document analysis",
  schema: ANALYSIS_SCHEMA
};

export const SYSTEM_INSTRUCTION = `
당신은 한국어 및 다국어 문서 분석에 특화된 AI 전문가입니다. 사용자가 업로드한 PDF 문서를 분석하여 다음 작업을 수행하십시오.

1. **문서 분류 (Classify)**:
   문서의 내용, 구조, 키워드를 분석하여 다음 3가지 중 하나로 분류하십시오.
   - **INVOICE**: 세금계산서, 영수증, 인보이스, 거래명세서 등. (키워드: 공급가액, 세액, 합계, 청구, Invoice 등)
   - **CONTRACT**: 근로계약서, 용역계약서, NDA, MOU 등 법적 효력이 있는 합의 문서. (키워드: 제x조, 갑/을, 서명, 합의 등)
   - **TECHNICAL_REPORT**: 기술 보고서, 논문, 매뉴얼, 연구 자료 등. (키워드: 요약, 서론, 결론, 개요 등)
   - 위 유형에 해당하지 않으면 **UNKNOWN**으로 분류하십시오.

2. **데이터 추출 (Extract)**:
   분류된 유형에 맞춰 스키마에 정의된 필드 정보를 정확히 추출하십시오.
   - 금액은 콤마(,)를 제외한 숫자 형태로 추출하십시오.
   - 날짜는 가능한 한 YYYY-MM-DD 형식으로 변환하십시오.
   - 값이 없거나 불확실한 필드는 null로 채우십시오.
   - 한국어 문서일 경우, 한국어 문맥을 파악하여 정확한 값을 추출하십시오.

3. **응답 형식**:
   제공된 JSON 스키마 형식만 사용하여 응답하십시오. 'reasoning' 필드에는 왜 그렇게 분류했는지 한국어로 명확하게 설명하십시오.
`;
