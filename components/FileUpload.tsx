import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, FileCheck } from 'lucide-react';
import { fileToBase64 } from '../utils/fileHelpers';

interface FileUploadProps {
  onUpload: (file: File, base64: string) => void;
  isProcessing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUpload, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    setError(null);
    if (file.type !== 'application/pdf') {
      setError('PDF 파일만 지원됩니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError('파일 크기는 10MB를 초과할 수 없습니다.');
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      onUpload(file, base64);
    } catch (err) {
      setError('파일 처리에 실패했습니다. 다시 시도해 주세요.');
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (isProcessing) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [isProcessing, onUpload]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ease-out
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50/50 scale-[1.02] shadow-lg' 
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 hover:shadow-sm'
          }
          ${isProcessing ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'cursor-pointer bg-white'}
        `}
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileInput}
          disabled={isProcessing}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        <div className="flex flex-col items-center justify-center space-y-5">
          <div className={`
            p-5 rounded-full shadow-sm transition-colors duration-300
            ${isDragging ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500'}
          `}>
            {isProcessing ? (
               <div className="animate-pulse">
                 <FileCheck size={40} />
               </div>
            ) : (
               <Upload size={40} />
            )}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              {isProcessing ? '문서 분석 중...' : 'PDF 문서 업로드'}
            </h3>
            <p className="text-slate-500 text-sm">
              여기로 파일을 드래그하거나 클릭하여 선택하세요.
            </p>
          </div>
          <div className="flex items-center space-x-2 text-xs font-medium text-slate-400 bg-slate-100 px-4 py-1.5 rounded-full">
            <FileText size={14} />
            <span>지원 형식: PDF (최대 10MB)</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center justify-center space-x-2 text-red-500 text-sm animate-fade-in bg-red-50 p-3 rounded-lg border border-red-100">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;