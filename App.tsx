import React, { useState, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  ChevronRight,
  BrainCircuit,
  History,
  Trash2,
  BarChart3
} from 'lucide-react';
import FileUpload from './components/FileUpload';
import ResultViewer from './components/ResultViewer';
import { ChatGPTService } from './services/chatGptService';
import { ProcessedDocument, ProcessingStats } from './types';
import { APP_NAME } from './constants';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Compute stats
  const stats: ProcessingStats = useMemo(() => {
    const total = documents.length;
    const completed = documents.filter(d => d.status === 'completed');
    const success = completed.length;
    const failed = documents.filter(d => d.status === 'error').length;
    const totalConfidence = completed.reduce((acc, curr) => acc + (curr.result?.confidence || 0), 0);
    const averageConfidence = success > 0 ? totalConfidence / success : 0;

    return { total, success, failed, averageConfidence };
  }, [documents]);

  const handleUpload = async (file: File, base64: string) => {
    const newDoc: ProcessedDocument = {
      id: uuidv4(),
      fileName: file.name,
      fileSize: file.size,
      uploadDate: new Date(),
      base64Data: base64,
      status: 'processing'
    };

    setDocuments(prev => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    setIsProcessing(true);

    try {
      const result = await ChatGPTService.analyzeDocument(base64);
      
      setDocuments(prev => prev.map(doc => 
        doc.id === newDoc.id 
          ? { ...doc, status: 'completed', result } 
          : doc
      ));
    } catch (error) {
      console.error("Processing failed", error);
      setDocuments(prev => prev.map(doc => 
        doc.id === newDoc.id 
          ? { ...doc, status: 'error', errorMessage: '문서 분석에 실패했습니다. 파일 상태를 확인해주세요.' } 
          : doc
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDocuments(prev => prev.filter(d => d.id !== id));
    if (selectedDocId === id) {
      setSelectedDocId(null);
    }
  };

  const selectedDocument = documents.find(d => d.id === selectedDocId);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10 hidden md:flex shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
        <div className="p-6 border-b border-slate-100 flex items-center space-x-3 bg-gradient-to-r from-white to-slate-50">
          <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-200">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-slate-900 leading-none mb-1">{APP_NAME}</h1>
            <p className="text-[11px] text-slate-500 font-medium">AI Document Classifier</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          <div className="flex items-center justify-between px-2 mb-3 mt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">최근 기록</span>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{documents.length}</span>
          </div>
          
          {documents.length === 0 && (
            <div className="px-4 py-12 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
              <History className="mx-auto mb-3 opacity-30" size={24}/>
              <p>아직 분석된 문서가<br/>없습니다.</p>
            </div>
          )}

          {documents.map(doc => (
            <div 
              key={doc.id}
              onClick={() => !isProcessing && setSelectedDocId(doc.id)}
              className={`
                group relative flex items-center p-3 rounded-xl text-sm cursor-pointer transition-all duration-200 border
                ${selectedDocId === doc.id 
                  ? 'bg-indigo-50/80 text-indigo-700 font-medium border-indigo-200 shadow-sm' 
                  : 'bg-white text-slate-600 border-transparent hover:bg-slate-50 hover:border-slate-200'
                }
                ${isProcessing && selectedDocId !== doc.id ? 'opacity-50 pointer-events-none' : ''}
              `}
            >
              <div className={`mr-3 p-1.5 rounded-lg ${selectedDocId === doc.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400 group-hover:bg-white group-hover:shadow-sm transition-all'}`}>
                <FileText size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="truncate font-medium mb-0.5">{doc.fileName}</div>
                <div className="text-[10px] opacity-70 flex items-center">
                  <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    doc.status === 'completed' ? 'bg-green-500' : 
                    doc.status === 'error' ? 'bg-red-500' : 'bg-amber-500 animate-pulse'
                  }`}></span>
                  {doc.status === 'processing' ? '분석 중...' : 
                   doc.status === 'error' ? '실패' : 
                   doc.result?.documentType || '완료'}
                </div>
              </div>
              <button 
                onClick={(e) => handleDelete(doc.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all ml-1"
                title="삭제"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center space-x-2 text-sm text-slate-600 hover:text-indigo-600 cursor-pointer transition-colors p-2 rounded-lg hover:bg-white">
            <Settings size={16} />
            <span className="font-medium">환경 설정</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen bg-[#F8FAFC]">
        {/* Top Navigation / Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 flex items-center tracking-tight">
            {selectedDocument ? (
              <>
                <span className="text-slate-400 font-normal mr-3 text-sm bg-slate-100 px-2 py-1 rounded-md">문서 보기</span>
                <span className="truncate max-w-[300px]">{selectedDocument.fileName}</span>
              </>
            ) : (
              '대시보드'
            )}
          </h2>
          
          <div className="flex items-center space-x-8 text-sm">
             <div className="hidden sm:flex items-center space-x-3 group">
               <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-indigo-50 transition-colors">
                 <BarChart3 size={16} className="text-slate-400 group-hover:text-indigo-500" />
               </div>
               <div className="flex flex-col items-end">
                 <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">처리 완료</span>
                 <span className="font-bold text-slate-700 font-mono">{stats.total}건</span>
               </div>
             </div>
             <div className="hidden sm:flex items-center space-x-3 group">
               <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-green-50 transition-colors">
                 <BrainCircuit size={16} className="text-slate-400 group-hover:text-green-500" />
               </div>
               <div className="flex flex-col items-end">
                 <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">평균 정확도</span>
                 <span className="font-bold text-green-600 font-mono">{(stats.averageConfidence * 100).toFixed(0)}%</span>
               </div>
             </div>
             <div className="h-8 w-px bg-slate-200 hidden sm:block mx-2"></div>
             <div className="flex items-center space-x-2">
               <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-200 border-2 border-white">
                 KR
               </div>
             </div>
          </div>
        </header>

        <div className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
          {!selectedDocument ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-10 animate-fade-in-up">
              <div className="text-center max-w-2xl">
                <div className="inline-flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-6 border border-indigo-100 shadow-sm">
                  <BrainCircuit size={16} />
                  <span>ChatGPT 기반 문서 분석 엔진</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                  지능형 문서 자동 분류<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">데이터 추출 솔루션</span>
                </h1>
                <p className="text-lg text-slate-500 leading-relaxed font-light">
                  복잡한 세금계산서, 계약서, 기술 보고서를 업로드하세요.<br className="hidden md:block"/>
                  AI가 문맥을 이해하고 핵심 데이터를 자동으로 정형화합니다.
                </p>
              </div>
              
              <div className="w-full max-w-xl transform hover:-translate-y-1 transition-transform duration-300">
                 <FileUpload onUpload={handleUpload} isProcessing={isProcessing} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl mt-16">
                 <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-center group">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <LayoutDashboard size={24} />
                    </div>
                    <div className="font-bold text-slate-800 mb-2">자동 분류</div>
                    <p className="text-sm text-slate-500 leading-relaxed">문서의 구조를 파악하여 송장, 계약서, 보고서 등을 자동으로 분류합니다.</p>
                 </div>
                 <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-center group">
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <BrainCircuit size={24} />
                    </div>
                    <div className="font-bold text-slate-800 mb-2">문맥 이해</div>
                    <p className="text-sm text-slate-500 leading-relaxed">단순 키워드 매칭이 아닌 문맥을 이해하여 비정형 레이아웃도 분석합니다.</p>
                 </div>
                 <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-center group">
                    <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                      <FileText size={24} />
                    </div>
                    <div className="font-bold text-slate-800 mb-2">JSON 데이터</div>
                    <p className="text-sm text-slate-500 leading-relaxed">분석된 데이터를 즉시 활용 가능한 표준 JSON 포맷으로 추출합니다.</p>
                 </div>
              </div>
            </div>
          ) : (
             <div className="h-full flex flex-col">
               {selectedDocument.status === 'processing' ? (
                 <div className="flex-1 flex flex-col items-center justify-center space-y-8 min-h-[500px]">
                    <div className="relative w-24 h-24">
                       <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                       <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                       <div className="absolute inset-0 flex items-center justify-center">
                         <BrainCircuit className="text-indigo-500 animate-pulse" size={32} />
                       </div>
                    </div>
                    <div className="text-center">
                      <h3 className="text-2xl font-bold text-slate-800 mb-2">문서 정밀 분석 중</h3>
                      <p className="text-slate-500">AI가 문서 유형을 분류하고 핵심 데이터를 추출하고 있습니다.<br/>잠시만 기다려주세요.</p>
                    </div>
                 </div>
               ) : selectedDocument.status === 'error' ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center min-h-[500px]">
                    <div className="bg-red-50 p-6 rounded-full mb-6 shadow-lg shadow-red-100">
                      <LayoutDashboard className="text-red-500" size={48} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">분석 실패</h3>
                    <p className="text-slate-500 max-w-md mx-auto mb-8 leading-relaxed">
                      {selectedDocument.errorMessage || '예기치 않은 오류가 발생했습니다.'}
                    </p>
                    <button 
                      onClick={() => setSelectedDocId(null)}
                      className="px-8 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition shadow-lg hover:shadow-xl font-medium"
                    >
                      다른 문서 시도하기
                    </button>
                  </div>
               ) : (
                 <>
                   <div className="mb-6 md:hidden">
                     <button 
                       onClick={() => setSelectedDocId(null)}
                       className="text-sm text-indigo-600 font-medium hover:text-indigo-700 flex items-center bg-white px-3 py-2 rounded-lg shadow-sm border border-slate-200"
                     >
                       <ChevronRight className="rotate-180 mr-1" size={16}/> 목록으로 돌아가기
                     </button>
                   </div>
                   <ResultViewer document={selectedDocument} />
                 </>
               )}
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
