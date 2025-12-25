import React from 'react';
import { CheckCircle, FileText, Activity, AlertTriangle, File, Sparkles } from 'lucide-react';
import { ProcessedDocument, DocumentType } from '../types';
import { FIELD_LABELS } from '../constants';

interface ResultViewerProps {
  document: ProcessedDocument;
}

const ResultViewer: React.FC<ResultViewerProps> = ({ document }) => {
  if (!document.result) return null;

  const { documentType, confidence, extractedData, reasoning } = document.result;

  const getTypeLabel = (type: DocumentType) => {
    switch (type) {
      case DocumentType.INVOICE: return '청구서 / 송장';
      case DocumentType.CONTRACT: return '계약서';
      case DocumentType.TECHNICAL_REPORT: return '기술 보고서';
      default: return '미분류 문서';
    }
  };

  const getTypeColor = (type: DocumentType) => {
    switch (type) {
      case DocumentType.INVOICE: return 'text-purple-700 bg-purple-50 border-purple-200';
      case DocumentType.CONTRACT: return 'text-blue-700 bg-blue-50 border-blue-200';
      case DocumentType.TECHNICAL_REPORT: return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return 'text-green-600';
    if (score >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  // Helper to format values specifically for Korea/Global contexts
  const formatValue = (key: string, value: any) => {
    if (value === null || value === undefined) return '-';

    // Currency Formatting
    if (typeof value === 'number' && (key.toLowerCase().includes('amount') || key.includes('Value'))) {
       let currencyCode = 'KRW';
       
       // Safely access currency from extractedData
       const rawCurrency = (extractedData as any).currency;
       
       if (rawCurrency && typeof rawCurrency === 'string') {
          const cleanCurrency = rawCurrency.trim().toUpperCase();
          // Basic validation for ISO 4217 (3 letters)
          if (cleanCurrency.length === 3) {
             currencyCode = cleanCurrency;
          }
       }

       try {
         return new Intl.NumberFormat('ko-KR', { 
           style: 'currency', 
           currency: currencyCode 
         }).format(value);
       } catch (error) {
         // Fallback if the currency code is invalid (e.g. not supported by browser or invalid string)
         return new Intl.NumberFormat('ko-KR', { 
           style: 'currency', 
           currency: 'KRW' 
         }).format(value);
       }
    }

    if (Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-2">
          {value.map((item, idx) => (
            <span key={idx} className="bg-slate-100 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 border border-slate-200">
              #{item}
            </span>
          ))}
        </div>
      );
    }

    return String(value);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Left Column: Info & Preview */}
      <div className="flex flex-col space-y-6 h-full">
        {/* Classification Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50 to-transparent rounded-bl-full -mr-10 -mt-10 opacity-50"></div>
          
          <div className="flex items-center justify-between mb-6 relative z-10">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              <Activity className="mr-2 text-indigo-500" size={20} />
              AI 분석 결과
            </h3>
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border shadow-sm ${getTypeColor(documentType)}`}>
              {getTypeLabel(documentType)}
            </span>
          </div>

          <div className="mb-6 relative z-10">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-500 font-medium">분류 신뢰도</span>
              <span className={`font-bold font-mono ${getConfidenceColor(confidence)}`}>
                {(confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out ${confidence >= 0.9 ? 'bg-green-500' : confidence >= 0.7 ? 'bg-amber-400' : 'bg-red-400'}`}
                style={{ width: `${confidence * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative z-10">
            <div className="flex items-start">
              <Sparkles className="text-amber-400 mr-2 mt-0.5 flex-shrink-0" size={16} />
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">AI Reasoning</span>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {reasoning}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PDF Preview */}
        <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden shadow-md border border-slate-800 flex flex-col min-h-[400px]">
          <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
             <span className="text-xs text-slate-300 font-medium flex items-center truncate max-w-[200px]">
               <File size={14} className="mr-2 opacity-70" />
               {document.fileName}
             </span>
             <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">PDF Preview</span>
          </div>
          <iframe 
            src={`data:application/pdf;base64,${document.base64Data}#toolbar=0&navpanes=0`}
            className="w-full flex-1 bg-white"
            title="PDF Preview"
          />
        </div>
      </div>

      {/* Right Column: Extracted Data */}
      <div className="flex flex-col h-full overflow-hidden">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between backdrop-blur-sm">
            <h3 className="text-lg font-bold text-slate-800 flex items-center">
              <FileText className="mr-2 text-indigo-500" size={20} />
              추출된 데이터
            </h3>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider bg-white px-2 py-1 rounded border border-slate-200 shadow-sm">
              JSON Data
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/30">
            {Object.keys(extractedData).length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <AlertTriangle size={32} className="mb-3 opacity-30" />
                 <p className="text-sm">추출된 핵심 데이터가 없습니다.</p>
               </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(extractedData).map(([key, value]) => (
                  <div key={key} className="group bg-white p-4 rounded-xl border border-slate-150 hover:border-indigo-200 hover:shadow-md transition-all duration-200">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide group-hover:text-indigo-500 transition-colors">
                        {FIELD_LABELS[key] || key}
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono hidden sm:block">
                        {key}
                      </div>
                    </div>
                    <div className="text-slate-800 font-medium break-words text-sm mt-1">
                      {formatValue(key, value)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-slate-100 bg-white text-xs text-slate-400 flex justify-between items-center">
             <span className="font-mono">Schema: {documentType}_V1.0</span>
             <div className="flex items-center text-green-600 font-medium bg-green-50 px-2 py-1 rounded-md">
               <CheckCircle size={12} className="mr-1.5"/> 검증 완료
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultViewer;