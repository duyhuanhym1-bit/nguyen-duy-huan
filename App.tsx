import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import { HistoryItem, OriginalImage, DecorItem } from './types';
import { CATEGORIZED_STYLES, CATEGORIZED_APPLICATION_CONTEXTS } from './constants';
import { generateImageWithNewBackground, analyzeAndOptimizePrompt, analyzeFeedbackAndFormulateStrategy } from './services/geminiService';
import Spinner from './components/Spinner';
import ImageModal from './components/ImageModal';
import DownloadIcon from './components/icons/DownloadIcon';
import ReuseIcon from './components/icons/ReuseIcon';
import ZoomIcon from './components/icons/ZoomIcon';
import CloseIcon from './components/icons/CloseIcon';
import SparklesIcon from './components/icons/SparklesIcon';
import BookmarkIcon from './components/icons/BookmarkIcon';
import { 
  ProductsNode, 
  AIConfigNode, 
  StyleSelectNode, 
  DecorationsNode, 
  EnhanceRetouchNode,
  GeneratorNode, 
  ResultsNode 
} from './components/WorkflowNodes';
import { ArtAdvisorModal } from './components/ArtAdvisorModal';

const DAILY_LIMIT = 4000;
const STORAGE_KEY_USAGE = 'app_daily_usage_v1';

interface DecorSuggestion {
  category: string;
  icon: string;
  keywords: string[];
}

const DECOR_SUGGESTIONS: DecorSuggestion[] = [
  {
    category: "Mỹ phẩm & Làm đẹp",
    icon: "💄",
    keywords: ["giọt nước mọng", "lá trà xanh", "hoa nhài", "đá cuội nhẵn bóng", "bẹ hoa hồng", "cánh hoa cúc trắng", "nền nước trong suốt"]
  },
  {
    category: "Đồ gỗ & Nội thất",
    icon: "🪵",
    keywords: ["lá cây", "sàn gỗ", "nhánh cây khô", "sỏi tự nhiên", "dây thừng cói", "thảm vải bố", "ánh nắng qua khe cửa"]
  },
  {
    category: "Trang sức & Phụ kiện",
    icon: "✨",
    keywords: ["vải lụa satin rủ", "khay gương phản chiếu", "cánh hoa hồng khô", "bột ngọc trai", "khay gốm sứ trắng", "sợi lông vũ mềm"]
  },
  {
    category: "Thực phẩm & Đồ uống",
    icon: "☕",
    keywords: ["lát cam tươi", "lá húng quế", "hạt cà phê", "quế thanh", "hoa hồi", "khăn trải bàn caro", "thìa gỗ", "vải linen"]
  },
  {
    category: "Giày dép & Thời trang",
    icon: "👟",
    keywords: ["bục gỗ tối giản", "bục đá xi măng", "lá dương xỉ", "tạp chí mở sẵn", "bóng râm cây nhiệt đới", "nền cát mịn"]
  },
  {
    category: "Đồ điện tử & Công nghệ",
    icon: "💻",
    keywords: ["bục kim loại nhám", "dải đèn LED neon", "mặt kính đen bóng", "họa tiết vi mạch", "cây sen đá nhỏ", "bục xi măng xám"]
  }
];

const EyeDropperIcon: React.FC<{ className?: string, style?: React.CSSProperties }> = ({ className = "w-6 h-6", style }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className} style={style}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-2.121 2.121l-.688.192c-.328.092-.688.092-1.017 0l-.688-.192a3 3 0 0 0-2.121-2.121l-.192-.688c-.092-.328-.092-.688 0-1.017l.192-.688a3 3 0 0 0 2.121-2.121l.688-.192c.328.092.688.092 1.017 0l.688.192a3 3 0 0 0 2.121 2.121l.192.688c.092.328.092.688 0 1.017l-.192.688Zm1.188-8.828-4.5-4.5a1.5 1.5 0 0 1 2.121-2.121l4.5 4.5-2.121 2.121Zm-2.121 2.121 4.5 4.5 2.121-2.121-4.5-4.5-2.121 2.121Z" />
    </svg>
);

const ThumbsUpIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.896 0 1.7-.393 2.285-1.018a4.5 4.5 0 0 0 .5-3.376 1.8 1.8 0 0 1 3.513-.715c.196.7.674 1.28 1.34 1.62a4.49 4.49 0 0 1 2.232 3.486m-10 0a3 3 0 1 0-6 0v7a3 3 0 0 0 1 .5h1.25m3.75-7.5h6.633c.896 0 1.714.418 2.228 1.127l2.822 3.882c.42.578.435 1.353.037 1.944l-2.07 3.07a3 3 0 0 1-2.483 1.327H9.213" />
  </svg>
);

const ThumbsDownIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.367 13.75c-.896 0-1.7.393-2.285 1.018a4.5 4.5 0 0 0-.5 3.376 1.8 1.8 0 0 1-3.513.715c-.196-.7-.674-1.28-1.34-1.62a4.49 4.49 0 0 1-2.232-3.486m10 0a3 3 0 1 0 6 0v-7a3 3 0 0 0-1-.5h-1.25m-3.75 7.5H6.633a3 3 0 0 1-2.228-1.127l-2.822-3.882a1.946 1.946 0 0 1-.037-1.944l2.07-3.07a3 3 0 0 1 2.483-1.327h5.137" />
  </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);

const AlertTriangleIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
  </svg>
);

const RefreshIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);

const traverseFileTree = (entry: any): Promise<File[]> => {
  return new Promise<File[]>((resolve) => {
    if (entry.isFile) {
      entry.file(
        (file: File) => resolve([file]),
        () => resolve([])
      );
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const readAllEntries = (): Promise<any[]> => {
        return new Promise((resolveEntries) => {
          const results: any[] = [];
          const read = () => {
            dirReader.readEntries(
              (entries: any[]) => {
                if (entries.length === 0) {
                  resolveEntries(results);
                } else {
                  results.push(...entries);
                  read();
                }
              },
              () => resolveEntries(results)
            );
          };
          read();
        });
      };

      readAllEntries().then(async (entries) => {
        const filePromises = entries.map(ent => traverseFileTree(ent));
        const filesArrays = await Promise.all(filePromises);
        resolve(filesArrays.flat());
      });
    } else {
      resolve([]);
    }
  });
};

const fileToDataUri = (file: File): Promise<{ data: string, type: string }> => {
  if (file.type === 'image/avif') {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error("Không thể tạo canvas để chuyển đổi ảnh."));
      }
      const img = new Image();
      img.onload = () => {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64String = dataUrl.split(',')[1];
        resolve({ data: base64String, type: 'image/jpeg' });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error(`Không thể tải ảnh AVIF để chuyển đổi: ${file.name}`));
      };
      img.src = URL.createObjectURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const base64String = (event.target.result as string).split(',')[1];
        resolve({ data: base64String, type: file.type });
      } else {
        reject(new Error(`Không thể đọc tệp hình ảnh: ${file.name}`));
      }
    };
    reader.onerror = () => {
        reject(new Error(`Đã xảy ra lỗi khi đọc tệp: ${file.name}`));
    };
    reader.readAsDataURL(file);
  });
};

const stringToSeed = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
};

const base64ToBlob = (base64: string, type: string): Blob => {
   const byteCharacters = atob(base64);
   const byteNumbers = new Array(byteCharacters.length);
   for (let i = 0; i < byteCharacters.length; i++) {
       byteNumbers[i] = byteCharacters.charCodeAt(i);
   }
   const byteArray = new Uint8Array(byteNumbers);
   return new Blob([byteArray], { type });
};

const compressImageToMaxDimension = (file: File, maxDim = 800): Promise<{ data: string; type: string }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error("Không thể tạo canvas để nén ảnh."));
      }
      
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const base64String = dataUrl.split(',')[1];
      resolve({ data: base64String, type: 'image/jpeg' });
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => {
      reject(new Error("Không thể tải ảnh để nén."));
    };
    img.src = URL.createObjectURL(file);
  });
};

const getClosestAspectRatio = (width?: number, height?: number, isNewModel = true): string => {
  if (!width || !height) return '1:1';
  const ratio = width / height;
  
  const candidates: [number, string][] = [
    [1.0, '1:1'],
    [3/4, '3:4'],
    [4/3, '4:3'],
    [16/9, '16:9'],
    [9/16, '9:16'],
  ];

  if (isNewModel) {
    candidates.push(
      [1/4, '1:4'],
      [1/8, '1:8'],
      [4/1, '4:1'],
      [8/1, '8:1']
    );
  }

  let bestMatch = candidates[0];
  let minDiff = Math.abs(ratio - bestMatch[0]);

  for (let i = 1; i < candidates.length; i++) {
    const diff = Math.abs(ratio - candidates[i][0]);
    if (diff < minDiff) {
      minDiff = diff;
      bestMatch = candidates[i];
    }
  }

  return bestMatch[1];
};

const UTILITY_STYLES = CATEGORIZED_STYLES.find(c => c.category === "Tiện ích")?.styles || [];
const CUSTOM_COLOR_STYLE_ID = "CUSTOM_SOLID_COLOR";
const CUSTOM_STYLE_ID = "CUSTOM_STYLE";
const STYLE_IMAGE_ID = "STYLE_IMAGE";


const HistoryCard: React.FC<{
  item: HistoryItem;
  onUse: (imageUrl: string) => void;
  onDownload: (imageUrl: string) => void;
  onZoom: (imageUrl: string) => void;
  isErrorSelected?: boolean;
  onToggleErrorSelect?: () => void;
  errorSelectionMode?: boolean;
  currentRating?: 'like' | 'dislike' | null;
  onRate?: (rating: 'like' | 'dislike') => void;
}> = ({ 
  item, 
  onUse, 
  onDownload, 
  onZoom, 
  isErrorSelected = false, 
  onToggleErrorSelect, 
  errorSelectionMode = false,
  currentRating,
  onRate
}) => (
  <div 
    onClick={() => {
      if (errorSelectionMode && onToggleErrorSelect) {
        onToggleErrorSelect();
      }
    }}
    className={`relative group/card aspect-square bg-gray-800 rounded-lg overflow-hidden animate-fade-in transition-all duration-200 border-2 ${
      errorSelectionMode 
        ? 'cursor-pointer select-none' 
        : 'border-transparent hover:ring-2 hover:ring-purple-500/50'
    } ${
      errorSelectionMode && isErrorSelected 
        ? 'border-red-500 ring-4 ring-red-500/20 scale-[0.98]' 
        : errorSelectionMode 
          ? 'border-gray-700/60 hover:border-red-500/40' 
          : 'border-transparent'
    }`}
  >
    <img src={item.imageUrl} alt="Generated image" className="w-full h-full object-contain" />
    
    {/* Fast Evaluation overlay (like/dislike) always accessible */}
    {!errorSelectionMode && onRate && (
      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => onRate('like')}
          className={`p-1.5 rounded-lg border backdrop-blur-md transition-all duration-200 active:scale-90 ${
            currentRating === 'like'
              ? 'bg-green-600/95 border-green-500 text-white shadow-md shadow-green-500/20 scale-105'
              : 'bg-black/50 border-white/10 text-gray-400 hover:text-white hover:bg-black/70'
          }`}
          title="Thích"
        >
          <ThumbsUpIcon className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onRate('dislike')}
          className={`p-1.5 rounded-lg border backdrop-blur-md transition-all duration-200 active:scale-90 ${
            currentRating === 'dislike'
              ? 'bg-red-600/95 border-red-500 text-white shadow-md shadow-red-500/20 scale-105'
              : 'bg-black/50 border-white/10 text-gray-400 hover:text-white hover:bg-black/70'
          }`}
          title="Không thích"
        >
          <ThumbsDownIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    )}

    {/* Error selection overlays */}
    {errorSelectionMode && (
      <div className="absolute inset-0 bg-black/10 transition-colors group-hover/card:bg-black/20" />
    )}
    
    {errorSelectionMode && (
      <div className={`absolute top-3 right-3 px-2 py-1 rounded-md text-[11px] font-black tracking-wider transition-all shadow-md flex items-center gap-1.5 ${
        isErrorSelected 
          ? 'bg-red-600 text-white scale-105 border border-red-500' 
          : 'bg-gray-950/80 text-gray-400 border border-gray-700/60'
      }`}>
        {isErrorSelected ? (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-white animate-pulse">
              <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clipRule="evenodd" />
            </svg>
            BÁO LỖI
          </>
        ) : (
          <>
            <div className="w-2 h-2 rounded-full bg-gray-500" />
            BÁO LỖI
          </>
        )}
      </div>
    )}

    {/* Normal hover controls */}
    {!errorSelectionMode && (
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover/card:bg-opacity-60 transition-all duration-300 flex items-center justify-center space-x-3">
        <div className="relative group/button">
          <button 
            onClick={(e) => { e.stopPropagation(); onUse(item.imageUrl); }} 
            className="p-2 bg-white/20 rounded-full text-white opacity-0 group-hover/card:opacity-100 transition-opacity hover:bg-white/40"
          >
            <ReuseIcon className="w-5 h-5" />
          </button>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover/button:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
            Dùng lại
          </div>
        </div>

        <div className="relative group/button">
          <button 
            onClick={(e) => { e.stopPropagation(); onDownload(item.imageUrl); }} 
            className="p-2 bg-white/20 rounded-full text-white opacity-0 group-hover/card:opacity-100 transition-opacity hover:bg-white/40"
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover/button:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
            Tải xuống
          </div>
        </div>
        
        <div className="relative group/button">
          <button 
            onClick={(e) => { e.stopPropagation(); onZoom(item.imageUrl); }} 
            className="p-2 bg-white/20 rounded-full text-white opacity-0 group-hover/card:opacity-100 transition-opacity hover:bg-white/40"
          >
            <ZoomIcon className="w-5 h-5" />
          </button>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover/button:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
            Phóng to
          </div>
        </div>
      </div>
    )}
  </div>
);

const App: React.FC = () => {
  const [originalImages, setOriginalImages] = useState<OriginalImage[]>([]);
  const [generatedImages, setGeneratedImages] = useState<HistoryItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [zippingSessionId, setZippingSessionId] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>("Không có");
  const [customStyle, setCustomStyle] = useState<string>('');
  const [customDecoration, setCustomDecoration] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);
  const [modalImages, setModalImages] = useState<HistoryItem[]>([]);
  const [modalInitialIndex, setModalInitialIndex] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<string>("Thư viện Nền");
  const [activeAppContextCategory, setActiveAppContextCategory] = useState<string>(
    CATEGORIZED_APPLICATION_CONTEXTS && CATEGORIZED_APPLICATION_CONTEXTS.length > 0
      ? CATEGORIZED_APPLICATION_CONTEXTS[0].category
      : ""
  );
  const [isDraggingProducts, setIsDraggingProducts] = useState<boolean>(false);
  const [styleTab, setStyleTab] = useState<'library' | 'application'>('library');
  const [shouldCleanImages, setShouldCleanImages] = useState<boolean>(false);
  const [workflow, setWorkflow] = useState<'background' | 'decor'>('background');
  
  const [dailyUsage, setDailyUsage] = useState<number>(0);
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const [isColorPicking, setIsColorPicking] = useState<boolean>(false);
  const [colorPickerPreview, setColorPickerPreview] = useState<{ color: string; x: number; y: number } | null>(null);
  const firstImageRef = useRef<HTMLImageElement>(null);
  const customStyleTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [decorTab, setDecorTab] = useState<'library' | 'upload'>('library');
  const [temporaryDecorImages, setTemporaryDecorImages] = useState<OriginalImage[]>([]);
  const [isDraggingTempDecor, setIsDraggingTempDecor] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; x: number; y: number } | null>(null);
  const [userDecorCatalogue, setUserDecorCatalogue] = useState<DecorItem[]>([]);
  const [selectedCatalogueDecorIds, setSelectedCatalogueDecorIds] = useState<string[]>([]);
  const [isDraggingCatalogue, setIsDraggingCatalogue] = useState<boolean>(false);
  const catalogueUploadRef = useRef<HTMLInputElement>(null);

  const [styleImage, setStyleImage] = useState<OriginalImage | null>(null);
  const [isDraggingStyle, setIsDraggingStyle] = useState<boolean>(false);
  const [useStyleImageAsBase, setUseStyleImageAsBase] = useState<boolean>(true);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-flash-image');
  const [imageSize, setImageSize] = useState<string>('1K');
  const [aspectRatio, setAspectRatio] = useState<string>('original');
  const [lightingPreset, setLightingPreset] = useState<string>('default');
  const [productCategory, setProductCategory] = useState<string>('');
  const [errorSelectionMode, setErrorSelectionMode] = useState<boolean>(false);
  const [selectedErrorImageIds, setSelectedErrorImageIds] = useState<string[]>([]);
  const [isOptimizingPrompt, setIsOptimizingPrompt] = useState<boolean>(false);

  const [ratings, setRatings] = useState<Record<string, 'like' | 'dislike'>>(() => {
    try {
      const stored = localStorage.getItem('feedback_ratings');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [isAnalyzingFeedback, setIsAnalyzingFeedback] = useState<boolean>(false);
  const [feedbackAnalysisResult, setFeedbackAnalysisResult] = useState<string | null>(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Enhance & Studio Retouch State
  const [shouldEnhanceAndRetouch, setShouldEnhanceAndRetouch] = useState<boolean>(true);

  // Zoom & Pan states for flow workflow canvas
  const [zoom, setZoom] = useState<number>(0.85);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 40, y: 40 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  // Initial node layout coordinates
  const [nodePositions, setNodePositions] = useState<{ [nodeId: string]: { x: number; y: number } }>({
    'node-products': { x: 50, y: 100 },
    'node-ai-config': { x: 50, y: 550 },
    'node-style': { x: 520, y: 100 },
    'node-decorations': { x: 520, y: 700 },
    'node-enhance-retouch': { x: 1020, y: 100 },
    'node-generator': { x: 1020, y: 550 },
    'node-results': { x: 1480, y: 100 }
  });

  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const nodeStartPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const workspaceRef = useRef<HTMLDivElement>(null);

  // Auto-fit view to device on mount
  useEffect(() => {
    const handleAutoFit = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setZoom(0.35);
        setPanOffset({ x: 15, y: 60 });
      } else if (width < 1024) {
        setZoom(0.45);
        setPanOffset({ x: 20, y: 60 });
      } else if (width < 1440) {
        setZoom(0.65);
        setPanOffset({ x: 30, y: 50 });
      } else {
        setZoom(0.85);
        setPanOffset({ x: 40, y: 40 });
      }
    };
    handleAutoFit();
    window.addEventListener('resize', handleAutoFit);
    return () => window.removeEventListener('resize', handleAutoFit);
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('input') || 
      target.closest('select') || 
      target.closest('textarea') || 
      target.closest('a') || 
      target.closest('.no-drag')
    ) {
      return;
    }
    
    if (target.closest('.node-card')) {
      return;
    }

    setIsPanning(true);
    panStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  }, [panOffset]);

  const handleNodeMouseDown = useCallback((nodeId: string, e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.closest('.node-header')) {
      return;
    }
    
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggedNodeId(nodeId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    nodeStartPosRef.current = nodePositions[nodeId] || { x: 0, y: 0 };
  }, [nodePositions]);

  const handleWorkspaceMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStartRef.current.x,
        y: e.clientY - panStartRef.current.y
      });
    } else if (draggedNodeId) {
      const dx = (e.clientX - dragStartRef.current.x) / zoom;
      const dy = (e.clientY - dragStartRef.current.y) / zoom;
      setNodePositions(prev => ({
        ...prev,
        [draggedNodeId]: {
          x: nodeStartPosRef.current.x + dx,
          y: nodeStartPosRef.current.y + dy
        }
      }));
    }
  }, [isPanning, draggedNodeId, zoom]);

  const handleWorkspaceMouseUp = useCallback(() => {
    setIsPanning(false);
    setDraggedNodeId(null);
  }, []);

  const handleCanvasWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = 1.1;
    let newZoom = zoom;
    if (e.deltaY < 0) {
      newZoom = Math.min(newZoom * zoomFactor, 2.5);
    } else {
      newZoom = Math.max(newZoom / zoomFactor, 0.25);
    }
    
    if (workspaceRef.current) {
      const rect = workspaceRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const canvasMouseX = (mouseX - panOffset.x) / zoom;
      const canvasMouseY = (mouseY - panOffset.y) / zoom;
      
      const newPanX = mouseX - canvasMouseX * newZoom;
      const newPanY = mouseY - canvasMouseY * newZoom;
      
      setZoom(newZoom);
      setPanOffset({ x: newPanX, y: newPanY });
    } else {
      setZoom(newZoom);
    }
  }, [zoom, panOffset]);

  const zoomIn = () => setZoom(z => Math.min(z * 1.2, 2.5));
  const zoomOut = () => setZoom(z => Math.max(z / 1.2, 0.25));
  const resetView = () => {
    setZoom(0.85);
    setPanOffset({ x: 40, y: 40 });
  };
  const fitToScreen = () => {
    setZoom(0.55);
    setPanOffset({ x: 20, y: 50 });
  };

  const jumpToNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    const pos = nodePositions[nodeId];
    if (pos && workspaceRef.current) {
      const rect = workspaceRef.current.getBoundingClientRect();
      const targetZoom = 0.95;
      const targetX = rect.width / 2 - (pos.x + 200) * targetZoom;
      const targetY = rect.height / 2 - (pos.y + 200) * targetZoom;
      setZoom(targetZoom);
      setPanOffset({ x: targetX, y: targetY });
    }
  };

  // Port Connection helper
  const getPortCoords = useCallback((nodeId: string, portType: 'in' | 'out') => {
    const pos = nodePositions[nodeId] || { x: 0, y: 0 };
    let width = 420;
    let height = 350;
    
    if (nodeId === 'node-products') {
      width = 410;
      height = 360;
    } else if (nodeId === 'node-ai-config') {
      width = 410;
      height = 320;
    } else if (nodeId === 'node-style') {
      width = 430;
      height = 540;
    } else if (nodeId === 'node-decorations') {
      width = 430;
      height = 520;
    } else if (nodeId === 'node-enhance-retouch') {
      width = 410;
      height = 280;
    } else if (nodeId === 'node-generator') {
      width = 410;
      height = 300;
    } else if (nodeId === 'node-results') {
      width = 540;
      height = 680;
    }
    
    if (portType === 'out') {
      return { x: pos.x + width, y: pos.y + 40 }; // Align connection near the top part of the node
    } else {
      return { x: pos.x, y: pos.y + 40 };
    }
  }, [nodePositions]);

  const handleRateImage = useCallback((imageId: string, rating: 'like' | 'dislike') => {
    setRatings(prev => {
      const updated = { ...prev };
      if (updated[imageId] === rating) {
        delete updated[imageId];
      } else {
        updated[imageId] = rating;
      }
      localStorage.setItem('feedback_ratings', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleAnalyzeFeedback = useCallback(async () => {
    const ratedItems = history.filter(item => ratings[item.id] !== undefined);
    
    if (ratedItems.length === 0) {
      alert("Vui lòng like hoặc dislike một vài ảnh kết quả trong Lịch sử để AI có thể phân tích xu hướng và đề ra chiến lược phù hợp nhé!");
      return;
    }

    setIsAnalyzingFeedback(true);
    setAnalysisError(null);
    setFeedbackAnalysisResult(null);
    setIsAnalysisModalOpen(true);

    try {
      const feedbackItems = ratedItems.map(item => ({
        rating: ratings[item.id],
        promptStyle: item.promptStyle,
        workflow: item.workflow,
        lightingPreset: item.lightingPreset,
        pickedColor: item.pickedColor,
        decorations: item.decorations,
        originalName: item.originalName
      }));

      const strategy = await analyzeFeedbackAndFormulateStrategy(feedbackItems);
      setFeedbackAnalysisResult(strategy);
    } catch (err: any) {
      setAnalysisError(err.message || "Đã xảy ra lỗi khi phân tích sở thích.");
    } finally {
      setIsAnalyzingFeedback(false);
    }
  }, [history, ratings]);

  const handleAutoOptimizePrompt = useCallback(async () => {
    if (originalImages.length === 0) {
      setError("Vui lòng tải lên ít nhất một ảnh sản phẩm để AI có thể phân tích và tối ưu bối cảnh phù hợp.");
      return;
    }
    
    setIsOptimizingPrompt(true);
    setError(null);
    try {
      const firstImage = originalImages[0];
      const optimizedPrompt = await analyzeAndOptimizePrompt(firstImage.data, firstImage.type);
      
      setCustomStyle(optimizedPrompt);
      setSelectedStyle(CUSTOM_STYLE_ID);
      setPickedColor(null);
      
      if (workflow !== 'background') {
        setWorkflow('background');
      }
      
      setTimeout(() => {
        customStyleTextareaRef.current?.focus();
      }, 100);
      
    } catch (err: any) {
      setError(err.message || "Không thể tự động tối ưu bối cảnh lúc này. Vui lòng thử lại.");
    } finally {
      setIsOptimizingPrompt(false);
    }
  }, [originalImages, workflow]);


  const handleAddKeywordToDecor = useCallback((keyword: string) => {
    setCustomDecoration(prev => {
      const trimmed = prev.trim();
      if (!trimmed) {
        return keyword;
      }
      
      const existingKeywords = trimmed.split(',').map(k => k.trim().toLowerCase());
      if (existingKeywords.includes(keyword.toLowerCase())) {
        return prev;
      }
      
      return `${trimmed}, ${keyword}`;
    });
  }, []);

  const isStyleImageMode = useMemo(() => selectedStyle === STYLE_IMAGE_ID, [selectedStyle]);

  const finalStyle = useMemo(() => {
    if (isStyleImageMode) return 'Phong cách từ ảnh tham chiếu';
    if (selectedStyle === CUSTOM_COLOR_STYLE_ID && pickedColor) return CUSTOM_COLOR_STYLE_ID;
    if (selectedStyle === CUSTOM_STYLE_ID) return customStyle.trim();
    return selectedStyle;
  }, [isStyleImageMode, customStyle, selectedStyle, pickedColor]);

  const isUtilityMode = useMemo(() => UTILITY_STYLES.includes(finalStyle) && workflow === 'background', [finalStyle, workflow]);

  useEffect(() => {
    const loadUsage = () => {
      const today = new Date().toDateString();
      const storedData = localStorage.getItem(STORAGE_KEY_USAGE);
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          if (parsed.date === today) {
            setDailyUsage(parsed.count || 0);
          } else {
            setDailyUsage(0);
            localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: 0 }));
          }
        } catch (e) {
          setDailyUsage(0);
          localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: 0 }));
        }
      } else {
        localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: 0 }));
      }
    };
    loadUsage();

    // Cache style reference loading from localStorage safely on mount
    const cachedStyle = localStorage.getItem('persistent_style_image');
    if (cachedStyle) {
      try {
        const parsed = JSON.parse(cachedStyle);
        if (parsed.data && parsed.type) {
          const blob = base64ToBlob(parsed.data, parsed.type);
          const url = URL.createObjectURL(blob);
          setStyleImage({
            data: parsed.data,
            type: parsed.type,
            url: url,
            id: parsed.id || 'cached-style-image'
          });
        }
      } catch (e) {
        console.error("Lỗi khi tải ảnh phông nền cố định đã lưu:", e);
      }
    }

    const cachedPref = localStorage.getItem('persistent_use_style_image_as_base');
    if (cachedPref !== null) {
      setUseStyleImageAsBase(cachedPref === 'true');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('persistent_use_style_image_as_base', String(useStyleImageAsBase));
  }, [useStyleImageAsBase]);

  const incrementDailyUsage = useCallback((amount: number) => {
    setDailyUsage(prev => {
      const newCount = prev + amount;
      const today = new Date().toDateString();
      localStorage.setItem(STORAGE_KEY_USAGE, JSON.stringify({ date: today, count: newCount }));
      return newCount;
    });
  }, []);
  
  const handleStartColorPick = useCallback(() => {
    if (originalImages.length === 0) {
      setError("Vui lòng tải ảnh sản phẩm lên trước khi lấy màu.");
      return;
    }
    setError(null);
    setIsColorPicking(true);
  }, [originalImages]);

  const handleColorPickEvent = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isColorPicking || !firstImageRef.current) return;
    const img = firstImageRef.current;
    const rect = img.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
    const scaleX = img.naturalWidth / img.clientWidth;
    const scaleY = img.naturalHeight / img.clientHeight;
    const canvasX = (e.clientX - rect.left) * scaleX;
    const canvasY = (e.clientY - rect.top) * scaleY;
    const pixel = ctx.getImageData(canvasX, canvasY, 1, 1).data;
    const color = `#${((1 << 24) + (pixel[0] << 16) + (pixel[1] << 8) + pixel[2]).toString(16).slice(1)}`;

    if (e.type === 'mousemove') {
      setColorPickerPreview({ color, x: e.clientX, y: e.clientY });
    } else if (e.type === 'click') {
      setPickedColor(color);
      setSelectedStyle(CUSTOM_COLOR_STYLE_ID);
      setActiveCategory("Studio Màu Trơn");
      setCustomStyle('');
      setStyleImage(null);
      setIsColorPicking(false);
      setColorPickerPreview(null);
    }
  }, [isColorPicking]);

  const handleCancelColorPick = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsColorPicking(false);
      setColorPickerPreview(null);
    }
  }, []);

  useEffect(() => {
    if (isColorPicking) {
      document.body.style.cursor = 'crosshair';
      document.addEventListener('keydown', handleCancelColorPick);
      return () => {
        document.body.style.cursor = 'default';
        document.removeEventListener('keydown', handleCancelColorPick);
      };
    }
  }, [isColorPicking, handleCancelColorPick]);

  const processProductImageFiles = useCallback(async (files: FileList | File[]) => {
    const filesArray = Array.isArray(files) ? files : Array.from(files);
    const imageFiles = filesArray.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
      try {
        const newImages = await Promise.all(
          imageFiles.map(async (file) => {
            const { data, type } = await fileToDataUri(file);
            const url = URL.createObjectURL(file);
            return new Promise<OriginalImage>((resolve) => {
              const img = new Image();
              img.onload = () => {
                resolve({ 
                  data, 
                  type, 
                  url, 
                  id: `${file.name}-${Date.now()}-${Math.random()}`, 
                  name: file.name,
                  width: img.naturalWidth,
                  height: img.naturalHeight
                });
              };
              img.onerror = () => {
                resolve({ 
                  data, 
                  type, 
                  url, 
                  id: `${file.name}-${Date.now()}-${Math.random()}`, 
                  name: file.name 
                });
              };
              img.src = url;
            });
          })
        );
        setOriginalImages(prev => [...prev, ...newImages]);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Lỗi xử lý tệp hình ảnh.');
      }
    }
  }, []);
  
  const handleRemoveOriginalImage = useCallback((idToRemove: string) => {
    setOriginalImages(prev => {
        const imageToRemove = prev.find(img => img.id === idToRemove);
        if (imageToRemove) URL.revokeObjectURL(imageToRemove.url);
        return prev.filter(img => img.id !== idToRemove);
    });
  }, []);

  const handleClearOriginalImages = useCallback(() => {
    setOriginalImages(prev => {
      prev.forEach(img => URL.revokeObjectURL(img.url));
      return [];
    });
    setGeneratedImages([]);
  }, []);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      await processProductImageFiles(files);
      e.target.value = '';
    }
  }, [processProductImageFiles]);
  
  const handleProductImageDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingProducts(false);
    
    const items = e.dataTransfer.items;
    if (items && items.length > 0) {
      const entryPromises: Promise<File[]>[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file') {
          const entry = item.webkitGetAsEntry ? item.webkitGetAsEntry() : (item as any).getAsEntry ? (item as any).getAsEntry() : null;
          if (entry) {
            entryPromises.push(traverseFileTree(entry));
          } else {
            const file = item.getAsFile();
            if (file) {
              entryPromises.push(Promise.resolve([file]));
            }
          }
        }
      }
      try {
        const filesArrays = await Promise.all(entryPromises);
        const allFiles = filesArrays.flat();
        if (allFiles.length > 0) {
          await processProductImageFiles(allFiles);
        }
      } catch (err: any) {
        setError('Lỗi khi đọc thư mục hoặc tệp kéo thả: ' + err.message);
      }
    } else {
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        await processProductImageFiles(files);
      }
    }
  }, [processProductImageFiles]);

  const processStyleImageFile = useCallback(async (file: File) => {
    try {
      const { data, type } = await compressImageToMaxDimension(file);
      const url = URL.createObjectURL(base64ToBlob(data, type));
      const id = `style-${file.name}-${Date.now()}`;
      const newStyleImage = { data, type, url, id };
      setStyleImage(prev => {
        if (prev) URL.revokeObjectURL(prev.url);
        return newStyleImage;
      });
      localStorage.setItem('persistent_style_image', JSON.stringify({ data, type, id }));
      setSelectedStyle(STYLE_IMAGE_ID);
      setCustomStyle('');
      setPickedColor(null);
    } catch (err: any) {
      setError(err.message || 'Lỗi xử lý tệp hình ảnh phong cách.');
    }
  }, []);

  const handleStyleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processStyleImageFile(file);
      e.target.value = '';
    }
  }, [processStyleImageFile]);

  const handleStyleImageDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingStyle(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processStyleImageFile(file);
  }, [processStyleImageFile]);

  const handleRemoveStyleImage = useCallback(() => {
    setStyleImage(prev => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
    localStorage.removeItem('persistent_style_image');
    if (isStyleImageMode) {
      setSelectedStyle(CATEGORIZED_STYLES[0].styles[0]);
    }
  }, [isStyleImageMode]);

  const addImagesToTemporary = useCallback(async (files: FileList) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
      try {
        const newImages = await Promise.all(
            imageFiles.map(async (file) => {
                const { data, type } = await fileToDataUri(file);
                const url = URL.createObjectURL(file);
                return { data, type, url, id: `${file.name}-${Date.now()}` };
            })
        );
        setTemporaryDecorImages(prev => [...prev, ...newImages]);
      } catch (err: any) {
        setError(err.message || 'Lỗi xử lý tệp decor.');
      }
    }
  }, []);

  const handleLoadCatalogueFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const jsonString = event.target?.result as string;
        const loadedData = JSON.parse(jsonString);
        if (Array.isArray(loadedData) && loadedData.every(item => 'data' in item && 'type' in item)) {
           const newCatalogue = loadedData.map((item: any) => {
              const blob = base64ToBlob(item.data, item.type);
              const url = URL.createObjectURL(blob);
              return { ...item, url, id: item.id || `${Date.now()}-${Math.random()}` };
           });
           setUserDecorCatalogue(prev => {
              prev.forEach(item => URL.revokeObjectURL(item.url));
              return newCatalogue;
           });
           setSelectedCatalogueDecorIds([]);
           setDecorTab('upload');
           setSuccess(`Tải Catalogue từ máy tính thành công! Đã khôi phục ${newCatalogue.length} vật tư trang trí.`);
        } else {
          throw new Error("Tệp catalogue không hợp lệ.");
        }
      } catch (err) {
        setError("Không thể đọc tệp catalogue. Vui lòng đảm bảo tệp có định dạng JSON chính xác.");
      }
    };
    reader.readAsText(file);
  }, []);

  const handleTemporaryDecorUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files) {
          await addImagesToTemporary(files);
          e.target.value = '';
      }
  }, [addImagesToTemporary]);

  const handleTemporaryDecorDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDraggingTempDecor(false);
      const files = e.dataTransfer.files;
      if (!files || files.length === 0) return;
      
      const jsonFile = Array.from(files).find((file: any) => file.name.endsWith('.json') || file.type === 'application/json') as File | undefined;
      if (jsonFile) {
          handleLoadCatalogueFile(jsonFile);
      } else {
          await addImagesToTemporary(files);
      }
  }, [addImagesToTemporary, handleLoadCatalogueFile]);

  const handleRemoveTemporaryDecor = useCallback((idToRemove: string) => {
      setTemporaryDecorImages(prev => {
          const itemToRemove = prev.find(img => img.id === idToRemove);
          if (itemToRemove) URL.revokeObjectURL(itemToRemove.url);
          return prev.filter(img => img.id !== idToRemove);
      });
  }, []);
  
  const addImagesToCatalogue = useCallback(async (files: FileList) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
      try {
        const newItems = await Promise.all(imageFiles.map(async (file) => {
            const { data, type } = await fileToDataUri(file);
            const url = URL.createObjectURL(file);
            const id = `${file.name}-${Date.now()}`;
            return { id, data, type, url };
        }));
        setUserDecorCatalogue(prev => [...prev, ...newItems]);
      } catch (err: any) {
        setError(err.message || 'Lỗi xử lý tệp catalogue.');
      }
    }
  }, []);

  const handleCatalogueDecorUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files) {
          await addImagesToCatalogue(files);
          e.target.value = '';
      }
  }, [addImagesToCatalogue]);

  const handleCatalogueDecorDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDraggingCatalogue(false);
      const files = e.dataTransfer.files;
      if (!files || files.length === 0) return;
      
      const jsonFile = Array.from(files).find((file: any) => file.name.endsWith('.json') || file.type === 'application/json') as File | undefined;
      if (jsonFile) {
          handleLoadCatalogueFile(jsonFile);
      } else {
          await addImagesToCatalogue(files);
      }
  }, [addImagesToCatalogue, handleLoadCatalogueFile]);

  const handleRemoveCatalogueDecor = useCallback((idToRemove: string) => {
      setUserDecorCatalogue(prev => {
          const itemToRemove = prev.find(item => item.id === idToRemove);
          if (itemToRemove) URL.revokeObjectURL(itemToRemove.url);
          return prev.filter(item => item.id !== idToRemove);
      });
      setSelectedCatalogueDecorIds(prev => prev.filter(id => id !== idToRemove));
  }, []);

  const handleToggleCatalogueDecorSelection = useCallback((id: string) => {
      setSelectedCatalogueDecorIds(prev =>
          prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
      );
  }, []);
  
  const handleSaveCatalogue = useCallback(() => {
      if (userDecorCatalogue.length === 0) return;
      const savableCatalogue = userDecorCatalogue.map(({ id, data, type }) => ({ id, data, type }));
      const jsonString = JSON.stringify(savableCatalogue, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'decor-catalogue.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setSuccess("Đã xuất tệp Catalogue (.json) thành công về máy tính!");
  }, [userDecorCatalogue]);
  
  const handleLoadCatalogue = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      handleLoadCatalogueFile(file);
      e.target.value = '';
  }, [handleLoadCatalogueFile]);

  /*
  const handleLoadCatalogue_UNUSED = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonString = event.target?.result as string;
          const loadedData = JSON.parse(jsonString);
          if (Array.isArray(loadedData) && loadedData.every(item => 'data' in item && 'type' in item)) {
             const newCatalogue = loadedData.map((item: any) => {
                const blob = base64ToBlob(item.data, item.type);
                const url = URL.createObjectURL(blob);
                return { ...item, url, id: item.id || `${Date.now()}-${Math.random()}` };
             });
             setUserDecorCatalogue(prev => {
               prev.forEach(item => URL.revokeObjectURL(item.url));
               return newCatalogue;
             });
             setSelectedCatalogueDecorIds([]);
             setSuccess(`Tải Catalogue từ máy tính thành công! Đã khôi phục ${newCatalogue.length} vật tư trang trí.`);
          } else throw new Error("Tệp catalogue không hợp lệ.");
        } catch (err) {
          setError("Không thể đọc tệp catalogue. Vui lòng đảm bảo tệp có định dạng JSON chính xác.");
        }
      };
      reader.readAsText(file);
      e.target.value = '';
  }, []);
  */

  const handleGenerate = useCallback(async () => {
    if (originalImages.length === 0) return;
    if (workflow === 'background' && !finalStyle) return;

    if (dailyUsage + originalImages.length > DAILY_LIMIT) {
        const remaining = Math.max(0, DAILY_LIMIT - dailyUsage);
        setError(`Vượt quá giới hạn! Bạn còn lại ${remaining} lượt, nhưng đang tạo ${originalImages.length} ảnh. Vui lòng giảm số lượng ảnh hoặc chờ sang ngày mai.`);
        return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingProgress('');
    
    const sessionTimestamp = Date.now();
    const sessionId = `session-${sessionTimestamp}`;
    const sessionDate = new Date(sessionTimestamp);
    const sessionName = `Phiên ${sessionDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} (${sessionDate.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })})`;
    
    const BATCH_SIZE = 5; 
    
    try {
      const finalDecorations = isUtilityMode ? [] : [];
      if (!isUtilityMode && customDecoration.trim()) finalDecorations.push(customDecoration.trim());
      
      const selectedCatalogueItems = userDecorCatalogue.filter(item => selectedCatalogueDecorIds.includes(item.id));
      const allCustomDecorImages = [...temporaryDecorImages, ...selectedCatalogueItems];
      const finalCustomDecorImages = isUtilityMode ? [] : allCustomDecorImages.map(img => ({ data: img.data, mimeType: img.type }));
      const finalReferenceObjects: any[] = [];
      const referenceDescription = "";
      const finalStyleImage = styleImage && (isStyleImageMode || useStyleImageAsBase) ? { data: styleImage.data, mimeType: styleImage.type } : undefined;

      const seed = stringToSeed(finalStyle + finalDecorations.join() + allCustomDecorImages.map(i => i.id).join());
      
      for (let i = 0; i < originalImages.length; i += BATCH_SIZE) {
          const batch = originalImages.slice(i, i + BATCH_SIZE);
          setLoadingProgress(`Đang xử lý nhóm ảnh ${Math.floor(i/BATCH_SIZE) + 1} / ${Math.ceil(originalImages.length/BATCH_SIZE)}...`);
          
          const batchPromises = batch.map(originalImage => {
            const resolvedAspectRatio = aspectRatio === 'original'
              ? getClosestAspectRatio(originalImage.width, originalImage.height, selectedModel !== 'gemini-2.5-flash-image')
              : aspectRatio;
            return generateImageWithNewBackground(originalImage.data, originalImage.type, finalStyle, seed, finalDecorations, finalCustomDecorImages, finalReferenceObjects, referenceDescription, shouldCleanImages, workflow, pickedColor, finalStyleImage, selectedModel, resolvedAspectRatio, imageSize, lightingPreset, shouldEnhanceAndRetouch)
            .then(base64 => ({ status: 'fulfilled', value: base64, id: originalImage.id, originalImage }))
            .catch(err => ({ status: 'rejected', reason: err, id: originalImage.id }));
          });
          
          const batchResults: any[] = await Promise.all(batchPromises);
          const newGeneratedImages: HistoryItem[] = [];
          let successCount = 0;

          let batchError: string | null = null;
          for (const result of batchResults) {
              if (result.status === 'fulfilled') {
                  newGeneratedImages.push({
                      id: `${Date.now()}-${Math.random()}`,
                      imageUrl: `data:image/png;base64,${result.value}`,
                      originalName: result.originalImage?.name,
                      originalImageUrl: result.originalImage?.url || (result.originalImage?.data ? `data:${result.originalImage.type};base64,${result.originalImage.data}` : undefined),
                      originalImage: result.originalImage,
                      createdAt: Date.now(),
                      promptStyle: finalStyle,
                      workflow: workflow,
                      lightingPreset: lightingPreset,
                      pickedColor: pickedColor,
                      decorations: finalDecorations,
                      sessionId: sessionId,
                      sessionName: sessionName
                  });
                  successCount++;
              } else {
                  console.error(result.reason);
                  batchError = result.reason?.message || "Đã xảy ra lỗi khi tạo ảnh.";
              }
          }
          
          if (batchError) {
              setError(batchError);
          }
          
          if (newGeneratedImages.length > 0) {
              setGeneratedImages(prev => [...newGeneratedImages, ...prev]);
              setHistory(prev => [...newGeneratedImages, ...prev]);
          }
          if (successCount > 0) incrementDailyUsage(successCount);
      }
      setLoadingProgress('');
    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImages, finalStyle, isUtilityMode, customDecoration, temporaryDecorImages, userDecorCatalogue, selectedCatalogueDecorIds, shouldCleanImages, workflow, pickedColor, isStyleImageMode, styleImage, dailyUsage, incrementDailyUsage, selectedModel, aspectRatio, imageSize, lightingPreset, shouldEnhanceAndRetouch]);

  const handleDownload = useCallback((imageUrl: string, filename?: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename || `product-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleDownloadAllForItems = useCallback((items: HistoryItem[]) => {
    items.forEach((image, index) => {
      const filename = image.originalName || `product-image-${index + 1}-${Date.now()}.png`;
      setTimeout(() => handleDownload(image.imageUrl, filename), index * 250);
    });
  }, [handleDownload]);

  const handleDownloadAll = useCallback(() => {
    handleDownloadAllForItems(generatedImages);
  }, [generatedImages, handleDownloadAllForItems]);

  const handleDownloadZipForItems = useCallback(async (items: HistoryItem[], zipName: string, sessionId?: string) => {
    if (items.length === 0) return;
    if (sessionId) {
      setZippingSessionId(sessionId);
    } else {
      setIsZipping(true);
    }
    setError(null);
    try {
      const zip = new JSZip();
      const nameCountMap = new Map<string, number>();

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        
        let baseName = item.originalName;
        if (!baseName) {
          baseName = `product-image-${i + 1}.png`;
        }

        let namePart = baseName;
        let extPart = '';
        const dotIndex = baseName.lastIndexOf('.');
        if (dotIndex !== -1) {
          namePart = baseName.substring(0, dotIndex);
          extPart = baseName.substring(dotIndex);
        } else {
          extPart = '.png';
        }

        let finalName = `${namePart}${extPart}`;
        if (nameCountMap.has(finalName)) {
          const count = nameCountMap.get(finalName)! + 1;
          nameCountMap.set(finalName, count);
          finalName = `${namePart}-${count}${extPart}`;
        } else {
          nameCountMap.set(finalName, 1);
        }

        const response = await fetch(item.imageUrl);
        const blob = await response.blob();
        zip.file(finalName, blob);
      }

      const zipContent = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipContent);
      link.download = `${zipName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi nén tệp ZIP.');
    } finally {
      if (sessionId) {
        setZippingSessionId(null);
      } else {
        setIsZipping(false);
      }
    }
  }, []);

  const handleDownloadZip = useCallback(async () => {
    await handleDownloadZipForItems(generatedImages, `ket-qua-anh-ai-${Date.now()}`);
  }, [generatedImages, handleDownloadZipForItems]);

  const handleUseAgain = useCallback(async (imageUrl: string) => {
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const baseFilename = `reused-${Date.now()}.png`;
        const file = new File([blob], baseFilename, { type: blob.type });
        const { data, type } = await fileToDataUri(file);
        const url = URL.createObjectURL(file);
        setOriginalImages(prev => {
          prev.forEach(img => URL.revokeObjectURL(img.url));
          return [{ data, type, url, id: `reused-${Date.now()}`, name: baseFilename }];
        });
        setGeneratedImages([{id: `reused-gen-${Date.now()}`, imageUrl: imageUrl, originalName: baseFilename}]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err: any) {
        setError(err.message || 'Lỗi khi sử dụng lại ảnh.');
      }
  }, []);

  const handleZoom = useCallback((imageUrl: string) => {
    // Tìm kiếm ảnh trong danh sách kết quả vừa tạo trước
    let list = generatedImages;
    let idx = list.findIndex(img => img.imageUrl === imageUrl);
    
    // Nếu không thấy, tìm trong lịch sử hoạt động
    if (idx === -1) {
      list = history;
      idx = list.findIndex(img => img.imageUrl === imageUrl);
    }
    
    if (idx !== -1) {
      setModalImages(list);
      setModalInitialIndex(idx);
    } else {
      // Fallback nếu không khớp danh sách nào
      setModalImages([{ id: 'single-fallback', imageUrl }]);
      setModalInitialIndex(0);
    }
    
    setModalImageUrl(imageUrl);
    setIsModalOpen(true);
  }, [generatedImages, history]);

  const handleToggleErrorImage = useCallback((id: string) => {
    setSelectedErrorImageIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }, []);

  const handleRegenerateErrors = useCallback(async () => {
    if (selectedErrorImageIds.length === 0) return;
    
    setIsLoading(true);
    setError(null);
    setLoadingProgress('Đang chuẩn bị tạo lại các ảnh lỗi...');
    
    try {
      const finalDecorations = isUtilityMode ? [] : [];
      if (!isUtilityMode && customDecoration.trim()) finalDecorations.push(customDecoration.trim());
      
      const selectedCatalogueItems = userDecorCatalogue.filter(item => selectedCatalogueDecorIds.includes(item.id));
      const allCustomDecorImages = [...temporaryDecorImages, ...selectedCatalogueItems];
      const finalCustomDecorImages = isUtilityMode ? [] : allCustomDecorImages.map(img => ({ data: img.data, mimeType: img.type }));
      const finalReferenceObjects: any[] = [];
      const referenceDescription = "";
      const finalStyleImage = styleImage && (isStyleImageMode || useStyleImageAsBase) ? { data: styleImage.data, mimeType: styleImage.type } : undefined;

      const seed = stringToSeed(finalStyle + finalDecorations.join() + allCustomDecorImages.map(i => i.id).join() + "-regen-" + Date.now());

      const selectedItems = generatedImages.filter(item => selectedErrorImageIds.includes(item.id));
      const itemsToRegenerate = selectedItems.map(item => {
        const original = item.originalImage || originalImages.find(img => img.name === item.originalName || img.url === item.originalImageUrl);
        return { item, original };
      }).filter(entry => entry.original !== undefined) as { item: HistoryItem; original: OriginalImage }[];

      if (itemsToRegenerate.length === 0) {
        throw new Error("Không tìm thấy ảnh gốc tương ứng để tạo lại.");
      }

      setLoadingProgress(`Đang xử lý tạo lại ${itemsToRegenerate.length} ảnh lỗi...`);

      const promises = itemsToRegenerate.map(async ({ item, original }) => {
        const resolvedAspectRatio = aspectRatio === 'original'
          ? getClosestAspectRatio(original.width, original.height, selectedModel !== 'gemini-2.5-flash-image')
          : aspectRatio;
        
        try {
          const base64 = await generateImageWithNewBackground(
            original.data,
            original.type,
            finalStyle,
            seed + Math.floor(Math.random() * 10000),
            finalDecorations,
            finalCustomDecorImages,
            finalReferenceObjects,
            referenceDescription,
            shouldCleanImages,
            workflow,
            pickedColor,
            finalStyleImage,
            selectedModel,
            resolvedAspectRatio,
            imageSize,
            lightingPreset,
            shouldEnhanceAndRetouch
          );
          
          return { status: 'fulfilled', value: base64, oldId: item.id, original };
        } catch (err) {
          return { status: 'rejected', reason: err, oldId: item.id };
        }
      });

      const results = await Promise.all(promises);
      let successCount = 0;
      let regenError: string | null = null;

      setGeneratedImages(prev => {
        let updated = [...prev];
        for (const result of results) {
          if (result.status === 'fulfilled') {
            const newId = `${Date.now()}-${Math.random()}`;
            const newUrl = `data:image/png;base64,${result.value}`;
            updated = updated.map(img => img.id === result.oldId ? {
              ...img,
              id: newId,
              imageUrl: newUrl,
              originalImage: result.original,
              createdAt: Date.now()
            } : img);
            successCount++;
          } else {
            regenError = result.reason?.message || "Đã xảy ra lỗi khi tạo lại ảnh.";
          }
        }
        return updated;
      });

      setHistory(prev => {
        let updated = [...prev];
        for (const result of results) {
          if (result.status === 'fulfilled') {
            const newId = `${Date.now()}-${Math.random()}`;
            const newUrl = `data:image/png;base64,${result.value}`;
            updated = updated.map(img => img.id === result.oldId ? {
              ...img,
              id: newId,
              imageUrl: newUrl,
              originalImage: result.original,
              createdAt: Date.now()
            } : img);
          }
        }
        return updated;
      });

      if (regenError) {
        setError(regenError);
      } else {
        setSelectedErrorImageIds([]);
        setErrorSelectionMode(false);
      }

      if (successCount > 0) {
        incrementDailyUsage(successCount);
      }
      setLoadingProgress('');
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tạo lại ảnh.');
    } finally {
      setIsLoading(false);
    }
  }, [
    selectedErrorImageIds,
    generatedImages,
    originalImages,
    finalStyle,
    isUtilityMode,
    customDecoration,
    temporaryDecorImages,
    userDecorCatalogue,
    selectedCatalogueDecorIds,
    shouldCleanImages,
    workflow,
    pickedColor,
    isStyleImageMode,
    styleImage,
    selectedModel,
    aspectRatio,
    imageSize,
    lightingPreset,
    incrementDailyUsage,
    shouldEnhanceAndRetouch
  ]);
  
  const currentCategory = useMemo(() => CATEGORIZED_STYLES.find(c => c.category === activeCategory), [activeCategory]);
  const currentAppContextCategory = useMemo(() => CATEGORIZED_APPLICATION_CONTEXTS.find(c => c.category === activeAppContextCategory), [activeAppContextCategory]);
  
  const hasDecorations = useMemo(() => (customDecoration.trim() !== '' || temporaryDecorImages.length > 0 || selectedCatalogueDecorIds.length > 0), [customDecoration, temporaryDecorImages, selectedCatalogueDecorIds]);

  const usagePercentage = Math.min(100, (dailyUsage / DAILY_LIMIT) * 100);
  const remainingQuota = Math.max(0, DAILY_LIMIT - dailyUsage);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Esc key -> Close zoom modal if open
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (isModalOpen) {
          setIsModalOpen(false);
        }
      }

      // 2. Ctrl + Enter or Cmd + Enter -> Generate images
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const isGenerateDisabled = originalImages.length === 0 || isLoading || (workflow === 'background' && !finalStyle) || (workflow === 'decor' && !hasDecorations) || remainingQuota <= 0;
        if (!isGenerateDisabled) {
          e.preventDefault();
          handleGenerate();
        }
      }

      // 3. Ctrl + S or Cmd + S -> Download all generated images
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (generatedImages.length > 0) {
          e.preventDefault();
          handleDownloadAll();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen, originalImages, isLoading, workflow, finalStyle, hasDecorations, remainingQuota, handleGenerate, generatedImages, handleDownloadAll]);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      const items = clipboardData.items;
      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) {
            files.push(file);
          }
        }
      }

      if (files.length > 0) {
        e.preventDefault();
        processProductImageFiles(files);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [processProductImageFiles]);

  const groupedHistory = useMemo(() => {
    const groupsMap: Record<string, { title: string; items: HistoryItem[]; timestamp: number }> = {};
    
    // Sort history items from newest to oldest
    const sortedHistory = [...history].sort((a, b) => {
      const timeA = a.createdAt || parseInt(a.id.split('-')[0]) || 0;
      const timeB = b.createdAt || parseInt(b.id.split('-')[0]) || 0;
      return timeB - timeA;
    });

    let autoSessionCounter = 1;
    let lastTime = 0;
    let currentAutoSessionId = '';
    let currentAutoSessionName = '';

    sortedHistory.forEach(item => {
      const ts = item.createdAt || parseInt(item.id.split('-')[0]) || Date.now();
      
      let sId = item.sessionId;
      let sName = item.sessionName;

      if (!sId) {
        // Fallback grouping: if within 2 minutes (120000ms) of last item, group together
        if (lastTime && Math.abs(lastTime - ts) < 120000) {
          sId = currentAutoSessionId;
          sName = currentAutoSessionName;
        } else {
          currentAutoSessionId = `auto-session-${ts}`;
          const date = new Date(ts);
          currentAutoSessionName = `Phiên tự động lúc ${date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} (${date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })})`;
          sId = currentAutoSessionId;
          sName = currentAutoSessionName;
        }
      }

      if (sId && sName) {
        if (!groupsMap[sId]) {
          groupsMap[sId] = {
            title: sName,
            items: [],
            timestamp: ts
          };
        }
        groupsMap[sId].items.push(item);
      }
      
      lastTime = ts;
    });

    // Convert map to array and sort by group timestamp descending
    return Object.entries(groupsMap)
      .map(([id, g]) => ({
        sessionId: id,
        title: g.title,
        items: g.items
      }))
      .sort((a, b) => {
        const itemA = a.items[0];
        const itemB = b.items[0];
        const tsA = itemA?.createdAt || parseInt(itemA?.id.split('-')[0]) || 0;
        const tsB = itemB?.createdAt || parseInt(itemB?.id.split('-')[0]) || 0;
        return tsB - tsA;
      });
  }, [history]);

  const renderInlineBold = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-white font-extrabold">{part}</strong>;
      }
      return part;
    });
  };

  const parseMarkdownToReact = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    return lines.map((line, index) => {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('###')) {
        return (
          <h3 key={index} className="text-lg font-bold text-purple-300 mt-6 mb-3 flex items-center gap-2 border-b border-gray-700/50 pb-1.5">
            {trimmed.replace('###', '').trim()}
          </h3>
        );
      }
      
      if (trimmed.startsWith('##')) {
        return (
          <h2 key={index} className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mt-8 mb-4">
            {trimmed.replace('##', '').trim()}
          </h2>
        );
      }

      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const content = trimmed.substring(1).trim();
        
        // Check if inline contains recommended prompt
        if (content.toLowerCase().includes('mô tả bối cảnh') || content.toLowerCase().includes('mota boicanh')) {
          // Extra formatting can be done if needed, but the main block detection below is highly reliable.
        }
        
        return (
          <li key={index} className="ml-5 list-disc text-gray-300 my-1.5 leading-relaxed text-sm">
            {renderInlineBold(content)}
          </li>
        );
      }

      // Check if this line is a prompt description block (usually inside ### 3. Prompt gợi ý)
      if (trimmed.startsWith('**Mô tả bối cảnh**:') || trimmed.startsWith('- **Mô tả bối cảnh**:') || trimmed.startsWith('* **Mô tả bối cảnh**:')) {
        const cleanLine = trimmed.replace(/^[\s*\-]+/, '').trim();
        const promptText = cleanLine.replace('**Mô tả bối cảnh**:', '').replace(/^[\s"“'‘]+|[\s"”'’]+$/g, '').trim();
        
        return (
          <div key={index} className="mt-2.5 mb-4 p-4 bg-gray-900/80 border border-purple-900/40 rounded-xl relative group/prompt shadow-inner">
            <p className="text-purple-200 font-medium text-sm pr-20 leading-relaxed italic">
              "{promptText}"
            </p>
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(promptText);
                  alert("Đã sao chép prompt tối ưu!");
                }}
                className="px-2 py-1 bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:text-white text-gray-300 text-[11px] font-medium rounded transition-all duration-200"
                title="Sao chép prompt"
              >
                Copy
              </button>
              <button
                onClick={() => {
                  setCustomStyle(promptText);
                  setSelectedStyle(CUSTOM_STYLE_ID);
                  setIsAnalysisModalOpen(false);
                  alert("Đã áp dụng prompt gợi ý này vào bối cảnh!");
                }}
                className="px-2 py-1 bg-purple-900 border border-purple-700 hover:bg-purple-600 hover:border-purple-500 text-purple-100 text-[11px] font-bold rounded transition-all duration-200"
                title="Sử dụng prompt này"
              >
                Sử dụng
              </button>
            </div>
          </div>
        );
      }

      if (trimmed === '') {
        return <div key={index} className="h-1.5" />;
      }

      return (
        <p key={index} className="text-gray-300 text-sm leading-relaxed my-1.5">
          {renderInlineBold(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      {isModalOpen && (
        <ImageModal 
          images={modalImages}
          initialIndex={modalInitialIndex}
          imageUrl={modalImageUrl || undefined}
          onClose={() => setIsModalOpen(false)}
          onDownload={handleDownload}
          onUse={handleUseAgain}
        />
      )}

      {isAnalysisModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={() => setIsAnalysisModalOpen(false)}>
          <div className="bg-gray-850 border border-gray-750 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh] animate-scale-up" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-purple-900/50 border border-purple-500/40 rounded-xl flex items-center justify-center text-purple-400">
                  <SparklesIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white leading-tight">CỐ VẤN MỸ THUẬT AI</h3>
                  <p className="text-[11px] text-gray-400">Phân tích đánh giá & Gợi ý chiến lược bối cảnh</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAnalysisModalOpen(false)}
                className="p-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white transition-colors"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-4 bg-gray-900/10">
              {isAnalyzingFeedback ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-purple-900/40 border-t-purple-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-2 w-12 h-12 border-4 border-indigo-900/40 border-b-indigo-400 rounded-full animate-spin-reverse"></div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-purple-300 font-bold animate-pulse text-base">Cố vấn AI đang phân tích...</p>
                    <p className="text-xs text-gray-500 max-w-sm">Đang tổng hợp các lượt Thích/Không thích, đối chiếu phong cách bối cảnh và điều chỉnh thiết lập ánh sáng để may đo chiến lược tối ưu cho bạn.</p>
                  </div>
                </div>
              ) : analysisError ? (
                <div className="p-5 bg-red-950/30 border border-red-500/30 rounded-xl text-center space-y-4">
                  <div className="w-12 h-12 bg-red-900/30 text-red-400 rounded-full flex items-center justify-center mx-auto text-xl font-bold">!</div>
                  <p className="text-red-300 font-medium text-sm">{analysisError}</p>
                  <button 
                    onClick={handleAnalyzeFeedback}
                    className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    Thử lại
                  </button>
                </div>
              ) : feedbackAnalysisResult ? (
                <div className="space-y-4">
                  <div className="bg-purple-950/20 border border-purple-800/20 p-4 rounded-xl flex items-start gap-3">
                    <span className="text-xl">💡</span>
                    <p className="text-xs text-purple-200 leading-relaxed font-medium">
                      Chiến lược này được tạo tự động bằng cách đúc kết từ các mẫu ảnh kết quả được bạn đánh giá. Sử dụng nút <strong className="text-purple-400 bg-purple-900/40 border border-purple-800/30 px-1 py-0.5 rounded text-[10px] font-mono mx-0.5">Sử dụng</strong> để tự động nhập nhanh prompt gợi ý vào ô tạo ảnh!
                    </p>
                  </div>
                  <div className="space-y-1 prose prose-invert max-w-none">
                    {parseMarkdownToReact(feedbackAnalysisResult)}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400">Không có dữ liệu phân tích.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-800 flex justify-end bg-gray-900/20">
              <button 
                onClick={() => setIsAnalysisModalOpen(false)}
                className="px-5 py-2 bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:text-white text-gray-300 text-xs font-bold rounded-xl transition-all"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      
      {previewImage && (
        <div style={{ top: `${previewImage.y + 15}px`, left: `${previewImage.x + 15}px` }} className="fixed z-50 p-2 bg-gray-800 border border-gray-600 rounded-lg shadow-xl pointer-events-none">
          <img src={previewImage.url} alt="Xem trước decor" className="w-48 h-48 object-cover rounded-md" crossOrigin="anonymous" />
        </div>
      )}

      {isColorPicking && colorPickerPreview && (
        <div style={{ left: `${colorPickerPreview.x}px`, top: `${colorPickerPreview.y}px`, backgroundColor: colorPickerPreview.color }} className="fixed w-10 h-10 rounded-full border-4 border-white shadow-lg pointer-events-none -translate-x-1/2 -translate-y-1/2 z-[9999] ring-2 ring-black" />
      )}
            <header className="h-16 bg-slate-950 border-b border-slate-850 flex items-center justify-between px-6 sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <SparklesIcon className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tight text-white flex items-center gap-2">
              TRÌNH THAY NỀN SẢN PHẨM AI <span className="text-[9px] uppercase bg-purple-900/60 text-purple-200 border border-purple-700/50 px-1.5 py-0.5 rounded-md font-bold font-mono tracking-widest">FLOW WORKSPACE</span>
            </h1>
            <p className="text-[10px] text-gray-400 font-medium">Bản đồ bối cảnh dạng kéo thả node • Kéo thả, thu phóng, kết nối tự động • Gemini Flash</p>
          </div>
        </div>
        
        {/* Top bar indicators & reset */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-900/90 border border-slate-850 px-2.5 py-1 rounded-lg flex items-center gap-2 text-[10px] text-gray-400 font-mono shadow-inner">
            <span>Zoom: {Math.round(zoom * 100)}%</span>
            <span className="text-gray-800">|</span>
            <span>Usage: {dailyUsage}/{DAILY_LIMIT}</span>
          </div>
          <button 
            type="button"
            onClick={resetView} 
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-gray-300 hover:text-white text-xs font-bold hover:bg-slate-850 shadow active:scale-95 transition-all"
            title="Khôi phục góc nhìn"
          >
            Reset View 🔄
          </button>
        </div>
      </header>

      {/* Workspace Canvas background & panning list */}
      <div 
        ref={workspaceRef}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleWorkspaceMouseMove}
        onMouseUp={handleWorkspaceMouseUp}
        onMouseLeave={handleWorkspaceMouseUp}
        onWheel={handleCanvasWheel}
        className={`flex-grow relative overflow-hidden bg-[#070b13] dot-grid cursor-grab active:cursor-grabbing ${isPanning ? 'cursor-grabbing' : ''}`}
        style={{ height: 'calc(100vh - 64px)' }}
      >
        <style>{`
          .dot-grid {
            background-size: 24px 24px;
            background-image: radial-gradient(circle, rgba(99, 102, 241, 0.05) 1px, transparent 1px);
          }
          @keyframes dash {
            to {
              stroke-dashoffset: -80;
            }
          }
          .anim-wire-pulse {
            stroke-dasharray: 8, 8;
            animation: dash 2.5s linear infinite;
          }
        `}</style>

        {/* Dynamic Nodes Container translated by Pan & Zoom */}
        <div 
          style={{ 
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`, 
            transformOrigin: '0 0',
            position: 'absolute',
            width: '4000px',
            height: '4000px',
          }}
          className="absolute inset-0 select-none pointer-events-none"
        >
          {/* Real-time SVG connections layer */}
          <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
            <defs>
              <linearGradient id="grad-products" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="grad-ai" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="grad-style" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="grad-decor" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="grad-gen" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.8" />
              </linearGradient>
              
              <filter id="wire-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Render Horizontal Bezier Curves */}
            {(() => {
              const p1 = getPortCoords('node-products', 'out');
              const p2 = getPortCoords('node-ai-config', 'out');
              const p3 = getPortCoords('node-style', 'out');
              const p4 = getPortCoords('node-decorations', 'out');
              const p4_5 = getPortCoords('node-enhance-retouch', 'out');
              const p5In = getPortCoords('node-generator', 'in');
              const p5Out = getPortCoords('node-generator', 'out');
              const p6 = getPortCoords('node-results', 'in');

              const drawBezierPath = (x1: number, y1: number, x2: number, y2: number) => {
                const dx = Math.max(120, Math.abs(x2 - x1) * 0.5);
                return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
              };

              return (
                <>
                  <path d={drawBezierPath(p1.x, p1.y, p5In.x, p5In.y)} stroke="url(#grad-products)" strokeWidth="3" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                  <path d={drawBezierPath(p2.x, p2.y, p5In.x, p5In.y)} stroke="url(#grad-ai)" strokeWidth="3" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                  <path d={drawBezierPath(p3.x, p3.y, p5In.x, p5In.y)} stroke="url(#grad-style)" strokeWidth="3" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                  <path d={drawBezierPath(p4.x, p4.y, p5In.x, p5In.y)} stroke="url(#grad-decor)" strokeWidth="3" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                  <path d={drawBezierPath(p4_5.x, p4_5.y, p5In.x, p5In.y)} stroke="url(#grad-ai)" strokeWidth="3" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                  <path d={drawBezierPath(p5Out.x, p5Out.y, p6.x, p6.y)} stroke="url(#grad-gen)" strokeWidth="4" fill="none" filter="url(#wire-glow)" className={isLoading ? "anim-wire-pulse" : ""} />
                </>
              );
            })()}
          </svg>

          {/* Render individual workflow nodes */}
          <div className="absolute inset-0 pointer-events-auto">
            
            {/* NODE 1: PRODUCTS INPUT */}
            {(() => {
              const nodeId = 'node-products';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '410px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.25)] border-emerald-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-emerald-900/40 via-emerald-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">📦 1. PHÔI SẢN PHẨM GỐC</span>
                    </div>
                    <span className="text-[9px] bg-emerald-950/80 text-emerald-300 border border-emerald-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">INPUT</span>
                  </div>
                  <ProductsNode 
                    originalImages={originalImages}
                    isDraggingProducts={isDraggingProducts}
                    shouldCleanImages={shouldCleanImages}
                    setShouldCleanImages={setShouldCleanImages}
                    handleImageUpload={handleImageUpload}
                    handleProductImageDrop={handleProductImageDrop}
                    handleRemoveOriginalImage={handleRemoveOriginalImage}
                    handleClearOriginalImages={handleClearOriginalImages}
                    isColorPicking={isColorPicking}
                    firstImageRef={firstImageRef}
                  />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 2: AI CONFIG */}
            {(() => {
              const nodeId = 'node-ai-config';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '410px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.25)] border-blue-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-blue-900/40 via-blue-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">⚙️ 2. AI CONFIGURATION</span>
                    </div>
                    <span className="text-[9px] bg-blue-950/80 text-blue-300 border border-blue-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">PARAMS</span>
                  </div>
                  <AIConfigNode 
                    isOptimizingPrompt={isOptimizingPrompt}
                    handleAutoOptimizePrompt={handleAutoOptimizePrompt}
                    selectedModel={selectedModel}
                    setSelectedModel={setSelectedModel}
                    aspectRatio={aspectRatio}
                    setAspectRatio={setAspectRatio}
                    imageSize={imageSize}
                    setImageSize={setImageSize}
                    lightingPreset={lightingPreset}
                    setLightingPreset={setLightingPreset}
                    originalImagesLength={originalImages.length}
                    selectedStyle={selectedStyle}
                  />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-blue-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 3: STYLES AND COLORS */}
            {(() => {
              const nodeId = 'node-style';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '430px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.25)] border-purple-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-purple-900/40 via-purple-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">🎨 3. PHONG CÁCH BỐI CẢNH</span>
                    </div>
                    <span className="text-[9px] bg-purple-950/80 text-purple-300 border border-purple-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">PARAMS</span>
                  </div>
                  <StyleSelectNode 
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    selectedStyle={selectedStyle}
                    setSelectedStyle={setSelectedStyle}
                    customStyle={customStyle}
                    setCustomStyle={setCustomStyle}
                    customStyleTextareaRef={customStyleTextareaRef}
                    pickedColor={pickedColor}
                    setPickedColor={setPickedColor}
                    isColorPicking={isColorPicking}
                    handleStartColorPick={handleStartColorPick}
                    styleImage={styleImage}
                    isDraggingStyle={isDraggingStyle}
                    handleStyleImageUpload={handleStyleImageUpload}
                    handleStyleImageDrop={handleStyleImageDrop}
                    handleRemoveStyleImage={handleRemoveStyleImage}
                    useStyleImageAsBase={useStyleImageAsBase}
                    setUseStyleImageAsBase={setUseStyleImageAsBase}
                  />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-purple-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 4: DECORATIONS */}
            {(() => {
              const nodeId = 'node-decorations';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '430px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-pink-500 shadow-[0_0_25px_rgba(236,72,153,0.25)] border-pink-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-pink-900/40 via-pink-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">🌿 4. TRANG TRÍ PHỤ TRỢ</span>
                    </div>
                    <span className="text-[9px] bg-pink-950/80 text-pink-300 border border-pink-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">PARAMS</span>
                  </div>
                  <DecorationsNode 
                    productCategory={productCategory}
                    setProductCategory={setProductCategory}
                    customDecoration={customDecoration}
                    setCustomDecoration={setCustomDecoration}
                    handleAddKeywordToDecor={handleAddKeywordToDecor}
                    decorTab={decorTab}
                    setDecorTab={setDecorTab}
                    temporaryDecorImages={temporaryDecorImages}
                    isDraggingTempDecor={isDraggingTempDecor}
                    handleTemporaryDecorUpload={handleTemporaryDecorUpload}
                    handleTemporaryDecorDrop={handleTemporaryDecorDrop}
                    handleRemoveTemporaryDecor={handleRemoveTemporaryDecor}
                    userDecorCatalogue={userDecorCatalogue}
                    selectedCatalogueDecorIds={selectedCatalogueDecorIds}
                    isDraggingCatalogue={isDraggingCatalogue}
                    handleCatalogueDecorUpload={handleCatalogueDecorUpload}
                    handleCatalogueDecorDrop={handleCatalogueDecorDrop}
                    handleRemoveCatalogueDecor={handleRemoveCatalogueDecor}
                    handleToggleCatalogueDecorSelection={handleToggleCatalogueDecorSelection}
                    handleSaveCatalogue={handleSaveCatalogue}
                    handleLoadCatalogue={handleLoadCatalogue}
                    catalogueUploadRef={catalogueUploadRef}
                  />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-pink-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 4.5: ENHANCE & STUDIO RETOUCH */}
            {(() => {
              const nodeId = 'node-enhance-retouch';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '410px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-cyan-500 shadow-[0_0_25px_rgba(6,182,212,0.25)] border-cyan-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-cyan-900/40 via-indigo-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">✨ 4.5. RETOUCH STUDIO & CẢI THIỆN</span>
                    </div>
                    <span className="text-[9px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">UTILITY</span>
                  </div>
                  <EnhanceRetouchNode 
                    shouldEnhanceAndRetouch={shouldEnhanceAndRetouch}
                    setShouldEnhanceAndRetouch={setShouldEnhanceAndRetouch}
                  />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-cyan-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 5: ACTIONS & PIPELINE GENERATOR */}
            {(() => {
              const nodeId = 'node-generator';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '410px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.25)] border-amber-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-amber-900/40 via-amber-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">⚡ 5. TRÌNH TẠO & XỬ LÝ</span>
                    </div>
                    <span className="text-[9px] bg-amber-950/80 text-amber-300 border border-amber-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">CORE</span>
                  </div>
                  <GeneratorNode 
                    originalImagesLength={originalImages.length}
                    isLoading={isLoading}
                    workflow={workflow}
                    finalStyle={finalStyle}
                    hasDecorations={hasDecorations}
                    remainingQuota={remainingQuota}
                    usagePercentage={usagePercentage}
                    handleGenerate={handleGenerate}
                    selectedModel={selectedModel}
                    selectedStyle={selectedStyle}
                    aspectRatio={aspectRatio}
                    shouldCleanImages={shouldCleanImages}
                    customDecoration={customDecoration}
                    handleAnalyzeFeedback={handleAnalyzeFeedback}
                    isAnalyzingFeedback={isAnalyzingFeedback}
                    shouldEnhanceAndRetouch={shouldEnhanceAndRetouch}
                  />
                  <div className="absolute top-[40px] -left-2 w-4 h-4 bg-amber-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Input Port" />
                  <div className="absolute top-[40px] -right-2 w-4 h-4 bg-orange-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Output Port" />
                </div>
              );
            })()}

            {/* NODE 6: RESULTS AND GALLERY */}
            {(() => {
              const nodeId = 'node-results';
              const pos = nodePositions[nodeId];
              return (
                <div 
                  key={nodeId}
                  onClick={(e) => { e.stopPropagation(); setSelectedNodeId(nodeId); }}
                  onMouseDown={(e) => handleNodeMouseDown(nodeId, e)}
                  style={{
                    position: 'absolute',
                    left: `${pos?.x}px`,
                    top: `${pos?.y}px`,
                    width: '540px',
                    zIndex: selectedNodeId === nodeId ? 40 : 20,
                  }}
                  className={`node-card bg-[#0b101c]/95 border border-slate-800 rounded-xl overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.6)] flex flex-col ${
                    selectedNodeId === nodeId ? 'ring-2 ring-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.25)] border-rose-500/50' : 'hover:border-slate-700'
                  }`}
                >
                  <div className="node-header cursor-grab active:cursor-grabbing px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80 bg-gradient-to-r from-rose-900/40 via-rose-950/20 to-slate-900/20 select-none">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse"></div>
                      <span className="text-[11px] font-black tracking-widest text-white">🖼️ 6. THƯ VIỆN KẾT QUẢ</span>
                    </div>
                    <span className="text-[9px] bg-rose-950/80 text-rose-300 border border-rose-800/50 px-1.5 py-0.5 rounded font-mono font-bold uppercase">GALLERY</span>
                  </div>
                  <ResultsNode 
                    generatedImages={generatedImages}
                    groupedHistory={groupedHistory}
                    isLoading={isLoading}
                    errorSelectionMode={errorSelectionMode}
                    setErrorSelectionMode={setErrorSelectionMode}
                    selectedErrorImageIds={selectedErrorImageIds}
                    setSelectedErrorImageIds={setSelectedErrorImageIds}
                    handleRegenerateErrors={handleRegenerateErrors}
                    handleDownload={handleDownload}
                    handleUseAgain={handleUseAgain}
                    handleZoom={handleZoom}
                    ratings={ratings}
                    handleRateImage={handleRateImage}
                    handleDownloadAll={handleDownloadAll}
                    handleDownloadZip={handleDownloadZip}
                    isZipping={isZipping}
                    handleDownloadZipForItems={handleDownloadZipForItems}
                    handleDownloadAllForItems={handleDownloadAllForItems}
                    zippingSessionId={zippingSessionId}
                  />
                  <div className="absolute top-[40px] -left-2 w-4 h-4 bg-rose-500 rounded-full border-4 border-[#070b13] shadow-md z-30" title="Input Port" />
                </div>
              );
            })()}

          </div>
        </div>

        {/* Floating Instruction / Shortcut panel */}
        <div className="absolute top-6 left-6 z-10 bg-slate-950/90 backdrop-blur-md border border-slate-850 p-3 rounded-xl shadow-2xl flex flex-col gap-2 max-w-xs pointer-events-auto">
          <div className="text-[9px] font-black tracking-widest text-purple-400 uppercase border-b border-slate-850 pb-1">CÁCH SỬ DỤNG WORKSPACE</div>
          <p className="text-[10px] text-gray-400 leading-relaxed font-mono text-[9px]">
            - Trượt bản đồ: Nhấp giữ chuột trái vào nền<br />
            - Di chuyển Node: Nhấp giữ tiêu đề Node<br />
            - Thu phóng: Cuộn chuột hoặc kéo nhấp hai ngón<br />
            - Căn giữa: Bấm Reset View 🔄 hoặc nút Fit
          </p>
        </div>

        {/* Floating Navigation Controls */}
        <div className="absolute bottom-6 left-6 z-10 bg-slate-950/90 backdrop-blur-md border border-slate-850 p-3 rounded-xl shadow-2xl flex flex-col gap-2 pointer-events-auto">
          <div className="text-[9px] font-black tracking-widest text-purple-400 uppercase border-b border-slate-850 pb-1">ĐIỀU HƯỚNG NHANH NODE</div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={zoomIn} className="w-7 h-7 flex items-center justify-center bg-slate-900 border border-slate-800 rounded font-bold hover:text-white hover:bg-slate-800" title="Phóng to">+</button>
            <button type="button" onClick={zoomOut} className="w-7 h-7 flex items-center justify-center bg-slate-900 border border-slate-800 rounded font-bold hover:text-white hover:bg-slate-800" title="Thu nhỏ">-</button>
            <button type="button" onClick={fitToScreen} className="px-1.5 h-7 flex items-center justify-center bg-slate-900 border border-slate-800 rounded text-[9px] font-bold hover:text-white hover:bg-slate-800">FIT</button>
            <button type="button" onClick={resetView} className="px-1.5 h-7 flex items-center justify-center bg-slate-900 border border-slate-800 rounded text-[9px] font-bold hover:text-white hover:bg-slate-800">1:1</button>
          </div>
          <div className="h-px bg-slate-850 my-1"></div>
          <div className="grid grid-cols-2 gap-1 text-[9px]">
            <button type="button" onClick={() => jumpToNode('node-products')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300">📦 1. Phôi gốc</button>
            <button type="button" onClick={() => jumpToNode('node-ai-config')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300">⚙️ 2. AI Config</button>
            <button type="button" onClick={() => jumpToNode('node-style')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300">🎨 3. Phong cách</button>
            <button type="button" onClick={() => jumpToNode('node-decorations')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300">🌿 4. Trang trí</button>
            <button type="button" onClick={() => jumpToNode('node-enhance-retouch')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-cyan-300">✨ 4.5. Retouch Studio</button>
            <button type="button" onClick={() => jumpToNode('node-generator')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300">⚡ 5. Trình Tạo</button>
            <button type="button" onClick={() => jumpToNode('node-results')} className="px-1.5 py-0.5 text-left bg-slate-900 hover:bg-slate-850 rounded text-gray-300 col-span-2">🖼️ 6. Kết quả</button>
          </div>
        </div>

        {/* Floating Toast Notification for Success/Error */}
        {(error || success) && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-md px-4 pointer-events-auto animate-fade-in">
            {error && (
              <div className="bg-red-950/95 border border-red-500/50 p-4 rounded-xl shadow-2xl flex items-start gap-3 backdrop-blur-md">
                <span className="text-lg">⚠️</span>
                <div className="flex-1">
                  <p className="text-xs text-red-200 font-bold uppercase tracking-wider">CÓ LỖI XẢY RA</p>
                  <p className="text-[11px] text-red-300/90 leading-relaxed mt-0.5 font-medium">{error}</p>
                </div>
                <button 
                  onClick={() => setError(null)} 
                  className="text-red-400 hover:text-white text-xs font-bold font-mono px-1 select-none"
                >
                  ✕
                </button>
              </div>
            )}
            {success && (
              <div className="bg-emerald-950/95 border border-emerald-500/50 p-4 rounded-xl shadow-2xl flex items-start gap-3 backdrop-blur-md">
                <span className="text-lg">✅</span>
                <div className="flex-1">
                  <p className="text-xs text-emerald-200 font-bold uppercase tracking-wider">THÀNH CÔNG</p>
                  <p className="text-[11px] text-emerald-300/90 leading-relaxed mt-0.5 font-medium">{success}</p>
                </div>
                <button 
                  onClick={() => setSuccess(null)} 
                  className="text-emerald-400 hover:text-white text-xs font-bold font-mono px-1 select-none"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        )}

        {/* Global Loading overlay on the core pipeline if needed */}
        {isLoading && (
          <div className="absolute top-6 right-6 z-10 bg-slate-950/90 backdrop-blur-md border border-slate-850 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider animate-pulse">HỆ THỐNG ĐANG TẠO ẢNH...</span>
              <span className="text-[9px] text-gray-400 font-mono">{loadingProgress || "Đang kết nối Gemini Flash..."}</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;