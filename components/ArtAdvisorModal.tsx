import React from 'react';

// Custom icons
const CloseIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 21l-.813-5.096L3 15l5.096-.813L9 9l.813 5.187L15 15l-5.187.904ZM18 10.5 17.344 7 14 6.344 17.344 5.7 18 2.3 18.656 5.7 22 6.344 18.656 7 18 10.5Zm-9-9L8.656 5 5 5.3 8.656 5.7 9 9l.344-3.3 3.7-.3-3.7-.4L9 1.5Z" />
  </svg>
);

interface ArtAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAnalyzingFeedback: boolean;
  analysisError: string | null;
  feedbackAnalysisResult: string | null;
  handleAnalyzeFeedback: () => void;
  parseMarkdownToReact: (text: string) => React.ReactNode;
}

export const ArtAdvisorModal: React.FC<ArtAdvisorModalProps> = ({
  isOpen,
  onClose,
  isAnalyzingFeedback,
  analysisError,
  feedbackAnalysisResult,
  handleAnalyzeFeedback,
  parseMarkdownToReact
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-purple-900/50 border border-purple-500/40 rounded-xl flex items-center justify-center text-purple-400">
              <SparklesIcon className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white leading-tight">CỐ VẤN MỸ THUẬT AI</h3>
              <p className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">Feedback & Art Advisor</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-gray-400 hover:text-white transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 bg-slate-950/10">
          {isAnalyzingFeedback ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-purple-900/40 border-t-purple-500 rounded-full animate-spin"></div>
              </div>
              <div className="text-center">
                <p className="text-purple-300 font-bold animate-pulse text-xs">Cố vấn AI đang phân tích...</p>
              </div>
            </div>
          ) : analysisError ? (
            <div className="p-5 bg-red-950/30 border border-red-500/30 rounded-xl text-center space-y-4">
              <p className="text-red-300 font-medium text-xs">{analysisError}</p>
              <button 
                type="button"
                onClick={handleAnalyzeFeedback}
                className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-[10px] font-bold rounded-lg transition-colors"
              >
                Thử lại
              </button>
            </div>
          ) : feedbackAnalysisResult ? (
            <div className="space-y-4">
              <div className="bg-purple-950/20 border border-purple-800/20 p-3 rounded-xl flex items-start gap-2.5">
                <span className="text-base">💡</span>
                <p className="text-[11px] text-purple-200 leading-relaxed font-medium">
                  Chiến lược này được đúc kết từ các mẫu ảnh kết quả được bạn đánh giá. Sử dụng nút gợi ý trong bối cảnh để áp dụng trực tiếp!
                </p>
              </div>
              <div className="space-y-1 text-xs text-gray-300 leading-relaxed max-w-none">
                {parseMarkdownToReact(feedbackAnalysisResult)}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-xs text-gray-400">Không có dữ liệu phân tích.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex justify-end bg-slate-950/20">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white text-gray-300 text-xs font-bold rounded-xl transition-all"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
