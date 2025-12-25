export enum DocumentType {
  INVOICE = 'INVOICE',
  CONTRACT = 'CONTRACT',
  TECHNICAL_REPORT = 'TECHNICAL_REPORT',
  UNKNOWN = 'UNKNOWN'
}

export interface ExtractedData {
  // Invoice Fields
  invoiceNumber?: string;
  totalAmount?: number;
  currency?: string;
  vendorName?: string;
  invoiceDate?: string;
  
  // Contract Fields
  contractId?: string;
  parties?: string[];
  effectiveDate?: string;
  expirationDate?: string;
  contractValue?: number;

  // Report Fields
  title?: string;
  author?: string;
  publicationDate?: string;
  summary?: string;
  keywords?: string[];
}

export interface AnalysisResult {
  documentType: DocumentType;
  confidence: number; // 0 to 1
  extractedData: ExtractedData;
  reasoning: string;
}

export interface ProcessedDocument {
  id: string;
  fileName: string;
  fileSize: number;
  uploadDate: Date;
  base64Data: string; // Storing for preview
  status: 'processing' | 'completed' | 'error';
  result?: AnalysisResult;
  errorMessage?: string;
}

export interface ProcessingStats {
  total: number;
  success: number;
  failed: number;
  averageConfidence: number;
}
