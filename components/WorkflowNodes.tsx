import React from 'react';
import { HistoryItem, OriginalImage, DecorItem } from '../types';
import { CATEGORIZED_STYLES } from '../constants';

// Icons imports (mirroring those in App)
import CloseIcon from './icons/CloseIcon';
import SparklesIcon from './icons/SparklesIcon';
import BookmarkIcon from './icons/BookmarkIcon';
import DownloadIcon from './icons/DownloadIcon';
import ReuseIcon from './icons/ReuseIcon';
import ZoomIcon from './icons/ZoomIcon';

const DAILY_LIMIT = 4000;

// Re-use internal custom icon indicators
const EyeDropperIcon: React.FC<{ className?: string, style?: React.CSSProperties }> = ({ className = "w-5 h-5", style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className} style={style}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-2.121 2.121l-.688.192c-.328.092-.688.092-1.017 0l-.688-.192a3 3 0 0 0 2.121-2.121l-.192-.688c-.092-.328-.092-.688 0-1.017l.192-.688a3 3 0 0 0 2.121-2.121l.688-.192c.328.092.688.092 1.017 0l.688.192a3 3 0 0 0 2.121 2.121l.192.688c.092.328.092.688 0 1.017l-.192.688Zm1.188-8.828-4.5-4.5a1.5 1.5 0 0 1 2.121-2.121l4.5 4.5-2.121 2.121Zm-2.121 2.121 4.5 4.5 2.121-2.121-4.5-4.5-2.121 2.121Z" />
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

const CUSTOM_STYLE_ID = "Mô tả của bạn...";
const CUSTOM_COLOR_STYLE_ID = "Studio Màu Trơn";
const STYLE_IMAGE_ID = "🔒 Ảnh Bàn Cố Định Của Bạn";

// NODE 1: PRODUCTS NODE
interface ProductsNodeProps {
  originalImages: OriginalImage[];
  isDraggingProducts: boolean;
  shouldCleanImages: boolean;
  setShouldCleanImages: (val: boolean) => void;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleProductImageDrop: (e: React.DragEvent) => void;
  handleRemoveOriginalImage: (id: string) => void;
  handleClearOriginalImages: () => void;
  isColorPicking: boolean;
  firstImageRef: React.RefObject<HTMLImageElement>;
}

export const ProductsNode: React.FC<ProductsNodeProps> = ({
  originalImages,
  isDraggingProducts,
  shouldCleanImages,
  setShouldCleanImages,
  handleImageUpload,
  handleProductImageDrop,
  handleRemoveOriginalImage,
  handleClearOriginalImages,
  isColorPicking,
  firstImageRef
}) => {
  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-xs text-emerald-400 font-bold tracking-wider">HÌNH SẢN PHẨM GỐC</span>
        {originalImages.length > 0 && (
          <button 
            type="button" 
            onClick={handleClearOriginalImages} 
            className="px-2.5 py-1 text-xs font-semibold text-gray-300 bg-slate-850 hover:bg-red-950/60 hover:text-red-400 rounded-lg transition-colors border border-slate-800"
          >
            Xóa tất cả
          </button>
        )}
      </div>

      <div
        className={`relative min-h-[140px] bg-slate-950/60 border border-dashed rounded-xl flex flex-col items-center justify-center p-3 transition-all duration-300 ${
          isDraggingProducts 
            ? 'border-emerald-500 bg-emerald-950/10 scale-[1.01]' 
            : 'border-slate-800 hover:border-emerald-500/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={handleProductImageDrop}
      >
        {isDraggingProducts && (
          <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1.5 pointer-events-none z-10 rounded-xl">
            <SparklesIcon className="w-6 h-6 text-emerald-400 animate-bounce" />
            <p className="text-emerald-200 font-bold text-xs">Thả ảnh sản phẩm vào đây</p>
          </div>
        )}

        {originalImages.length > 0 ? (
          <div className="w-full grid grid-cols-3 gap-2.5">
            {originalImages.map((image, index) => (
              <div key={image.id} className="relative aspect-square bg-slate-900 rounded-lg overflow-hidden border border-slate-800">
                <img 
                  ref={index === 0 ? firstImageRef : null} 
                  src={image.url} 
                  alt="Sản phẩm" 
                  className={`w-full h-full object-contain p-1 ${isColorPicking ? 'pointer-events-none' : ''}`} 
                  crossOrigin="anonymous" 
                />
                <button 
                  type="button" 
                  onClick={() => handleRemoveOriginalImage(image.id)} 
                  className="absolute top-1 right-1 bg-slate-950/90 text-gray-400 hover:text-white rounded-full p-1 hover:bg-red-600 border border-slate-800 transition-colors" 
                  title="Xóa"
                >
                  <CloseIcon className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label htmlFor="image-upload" className="cursor-pointer text-center text-gray-400 hover:text-white transition-colors aspect-square flex flex-col items-center justify-center bg-slate-950 hover:bg-slate-900 rounded-lg border border-slate-800 border-dashed">
              <p className="text-xl font-light">+</p>
              <p className="text-[10px] font-bold">Thêm ảnh</p>
            </label>
          </div>
        ) : (
          <label htmlFor="image-upload" className="cursor-pointer text-center text-gray-400 hover:text-gray-300 transition-all w-full py-6 flex flex-col items-center justify-center gap-2">
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-emerald-400 border border-slate-800 shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
              </svg>
            </div>
            <div className="px-2">
              <p className="text-xs font-bold text-gray-200">Kéo thả ảnh/thư mục sản phẩm vào đây</p>
              <p className="text-[9px] text-gray-500 mt-1">PNG, JPG, WEBP • Hỗ trợ Paste bối cảnh</p>
            </div>
          </label>
        )}
        <input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} multiple />
      </div>

      <div className="no-drag">
        <label className="flex items-center space-x-2.5 p-2.5 bg-slate-950/60 border border-slate-850 rounded-xl cursor-pointer hover:bg-slate-900 transition-colors">
          <input 
            type="checkbox" 
            checked={shouldCleanImages} 
            onChange={(e) => setShouldCleanImages(e.target.checked)} 
            className="form-checkbox h-4 w-4 bg-slate-900 border-slate-700 rounded text-emerald-500 focus:ring-emerald-600 focus:ring-offset-slate-900 cursor-pointer" 
          />
          <div className="flex items-center gap-1.5">
            <SparklesIcon className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-gray-200">Dọn dẹp phôi cùng lúc</span>
          </div>
        </label>
      </div>
    </div>
  );
};


// NODE 2: AI CONFIG NODE
interface AIConfigNodeProps {
  isOptimizingPrompt: boolean;
  handleAutoOptimizePrompt: () => void;
  selectedModel: string;
  setSelectedModel: (val: string) => void;
  aspectRatio: string;
  setAspectRatio: (val: string) => void;
  imageSize: string;
  setImageSize: (val: string) => void;
  lightingPreset: string;
  setLightingPreset: (val: string) => void;
  originalImagesLength: number;
  selectedStyle: string;
}

export const AIConfigNode: React.FC<AIConfigNodeProps> = ({
  isOptimizingPrompt,
  handleAutoOptimizePrompt,
  selectedModel,
  setSelectedModel,
  aspectRatio,
  setAspectRatio,
  imageSize,
  setImageSize,
  lightingPreset,
  setLightingPreset,
  originalImagesLength,
  selectedStyle
}) => {
  return (
    <div className="p-4 space-y-3.5 no-drag">
      <div className="flex items-center justify-between">
        <span className="text-xs text-blue-400 font-bold tracking-wider">THIẾT LẬP MÔ HÌNH AI & SIZE</span>
        <button
          type="button"
          onClick={handleAutoOptimizePrompt}
          disabled={isOptimizingPrompt}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
            isOptimizingPrompt
              ? 'bg-blue-900/20 text-blue-300 border-blue-900/50 cursor-wait'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 hover:from-blue-500 hover:to-indigo-500 active:scale-95'
          }`}
        >
          {isOptimizingPrompt ? (
            <>
              <div className="w-3 h-3 border-2 border-blue-200 border-t-transparent rounded-full animate-spin"></div>
              <span>Đang phân tích...</span>
            </>
          ) : (
            <>
              <SparklesIcon className="w-3 h-3 text-yellow-300 animate-pulse" />
              <span>Tự động bối cảnh</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Mô hình AI</label>
          <select 
            value={selectedModel} 
            onChange={(e) => {
              const m = e.target.value;
              setSelectedModel(m);
              if (m === 'gemini-2.5-flash-image' && imageSize !== '1K') {
                setImageSize('1K');
              }
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="gemini-3.1-flash-image">Gemini 3.1 Flash (Mới nhất)</option>
            <option value="gemini-3.1-flash-lite-image">Gemini 3.1 Flash-Lite (Nhanh & Nhẹ)</option>
            <option value="gemini-3-pro-image">Gemini 3 Pro (Chất lượng cao)</option>
            <option value="gemini-2.5-flash-image">Gemini 2.5 Flash (Tốc độ)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Khung hình bối cảnh</label>
          <select 
            value={selectedStyle === "Chuyển ảnh sang 1:1 bảo toàn sản phẩm" ? "1:1" : aspectRatio} 
            disabled={selectedStyle === "Chuyển ảnh sang 1:1 bảo toàn sản phẩm"}
            onChange={(e) => setAspectRatio(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <option value="original">📐 Giữ nguyên tỷ lệ gốc</option>
            <option value="1:1">1:1 (Vuông)</option>
            <option value="3:4">3:4 (Dọc)</option>
            <option value="4:3">4:3 (Ngang)</option>
            <option value="16:9">16:9 (Ngang rộng)</option>
            <option value="9:16">9:16 (Dọc dài)</option>
            {(selectedModel === 'gemini-3.1-flash-image' || selectedModel === 'gemini-3.1-flash-lite-image') && (
              <>
                <option value="1:4">1:4 (Dọc siêu dài)</option>
                <option value="1:8">1:8 (Dọc cực dài)</option>
                <option value="4:1">4:1 (Ngang siêu rộng)</option>
                <option value="8:1">8:1 (Ngang cực rộng)</option>
              </>
            )}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Độ phân giải</label>
            <select 
              value={imageSize} 
              disabled={selectedModel === 'gemini-2.5-flash-image'}
              onChange={(e) => setImageSize(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40"
            >
              {(selectedModel === 'gemini-3.1-flash-image' || selectedModel === 'gemini-3.1-flash-lite-image') && <option value="512px">512px</option>}
              <option value="1K">1K (Mặc định)</option>
              <option value="2K">2K (Rõ nét)</option>
              <option value="4K">4K (Nét căng)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase">Ánh sáng</label>
            <select 
              value={lightingPreset} 
              onChange={(e) => setLightingPreset(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="default">💡 Mặc định</option>
              <option value="bright_studio">📸 Studio sáng</option>
              <option value="natural_sunlight">☀️ Nắng tự nhiên</option>
              <option value="minimalist">☁️ Tối giản mỏng</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};


// NODE 3: STYLE SELECTION NODE
interface StyleSelectNodeProps {
  activeCategory: string;
  setActiveCategory: (val: string) => void;
  selectedStyle: string;
  setSelectedStyle: (val: string) => void;
  customStyle: string;
  setCustomStyle: (val: string) => void;
  customStyleTextareaRef: React.RefObject<HTMLTextAreaElement>;
  pickedColor: string | null;
  setPickedColor: (val: string | null) => void;
  isColorPicking: boolean;
  handleStartColorPick: () => void;
  styleImage: OriginalImage | null;
  isDraggingStyle: boolean;
  handleStyleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleStyleImageDrop: (e: React.DragEvent) => void;
  handleRemoveStyleImage: () => void;
  useStyleImageAsBase: boolean;
  setUseStyleImageAsBase: (val: boolean) => void;
}

export const StyleSelectNode: React.FC<StyleSelectNodeProps> = ({
  activeCategory,
  setActiveCategory,
  selectedStyle,
  setSelectedStyle,
  customStyle,
  setCustomStyle,
  customStyleTextareaRef,
  pickedColor,
  setPickedColor,
  isColorPicking,
  handleStartColorPick,
  styleImage,
  isDraggingStyle,
  handleStyleImageUpload,
  handleStyleImageDrop,
  handleRemoveStyleImage,
  useStyleImageAsBase,
  setUseStyleImageAsBase
}) => {
  const currentCategory = CATEGORIZED_STYLES.find(c => c.category === activeCategory) || CATEGORIZED_STYLES[0];

  return (
    <div className="p-4 space-y-4 no-drag">
      <div>
        <span className="text-xs text-purple-400 font-bold tracking-wider">PHONG CÁCH NỀN VÀ STUDIO MÀU SẮC</span>
      </div>

      {/* Tabs / Categories selectors */}
      <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-850">
        {CATEGORIZED_STYLES.map(cat => (
          <button 
            key={cat.category} 
            type="button"
            onClick={() => {
              setActiveCategory(cat.category);
              if (cat.category === 'Studio Màu Trơn') {
                setSelectedStyle(CUSTOM_COLOR_STYLE_ID);
              }
            }} 
            className={`flex-grow px-2.5 py-1.5 text-[10px] font-black rounded-lg transition-colors ${
              activeCategory === cat.category 
                ? 'bg-purple-600 text-white' 
                : 'hover:bg-slate-900 text-gray-400 hover:text-white'
            }`}
          >
            {cat.category}
          </button>
        ))}
        <button 
          type="button"
          onClick={() => {
            setActiveCategory("Studio Màu Trơn");
            setSelectedStyle(CUSTOM_COLOR_STYLE_ID);
          }} 
          className={`flex-grow px-2.5 py-1.5 text-[10px] font-black rounded-lg transition-colors ${
            activeCategory === "Studio Màu Trơn" 
              ? 'bg-purple-600 text-white' 
              : 'hover:bg-slate-900 text-gray-400 hover:text-white'
          }`}
        >
          Studio Màu Trơn
        </button>
      </div>

      {/* Style Presets Area */}
      {activeCategory !== "Studio Màu Trơn" && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-400 italic">{currentCategory?.description}</p>
          <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
            {currentCategory?.styles.map(style => (
              <button 
                key={style} 
                type="button"
                onClick={() => {
                  setSelectedStyle(style); 
                  setCustomStyle(''); 
                  setPickedColor(null);
                }} 
                className={`p-2 text-[11px] text-left rounded-lg font-medium transition-all ${
                  selectedStyle === style 
                    ? 'bg-purple-950/80 text-purple-200 ring-1 ring-purple-500 border border-purple-500' 
                    : 'bg-slate-950 border border-slate-900 text-gray-300 hover:border-slate-800 hover:text-white'
                }`}
              >
                {style}
              </button>
            ))}
            {activeCategory !== "Tiện ích" && (
              <button 
                type="button" 
                onClick={() => {
                  setSelectedStyle(CUSTOM_STYLE_ID); 
                  setCustomStyle(''); 
                  setPickedColor(null);
                  setTimeout(() => customStyleTextareaRef.current?.focus(), 50);
                }} 
                className={`p-2 text-[11px] text-center rounded-lg font-bold border border-dashed transition-all ${
                  selectedStyle === CUSTOM_STYLE_ID 
                    ? 'bg-purple-950/80 text-white border-purple-500' 
                    : 'border-slate-800 text-purple-400 hover:border-purple-500 hover:text-white'
                }`}
              >
                + Tự mô tả bối cảnh
              </button>
            )}
          </div>

          {(selectedStyle === CUSTOM_STYLE_ID || activeCategory === "Tiện ích") && (
            <div className="space-y-1.5">
              <label className="block text-[9px] font-bold text-gray-500 uppercase">Mô tả bối cảnh chi tiết</label>
              <textarea 
                ref={customStyleTextareaRef} 
                value={customStyle} 
                onChange={(e) => setCustomStyle(e.target.value)} 
                onFocus={() => { 
                  setSelectedStyle(CUSTOM_STYLE_ID); 
                  setPickedColor(null); 
                }} 
                placeholder="Ví dụ: bệ trưng bày bằng gỗ sồi sần sùi nằm trên cát trắng hoang dã bừng nắng sớm, xung quanh là sóng biển vỗ dạt dào..." 
                className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-gray-200 focus:ring-2 focus:ring-purple-500 focus:outline-none" 
                rows={2}
              />
            </div>
          )}
        </div>
      )}

      {/* Solid Color Picker Area */}
      {activeCategory === "Studio Màu Trơn" && (
        <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl space-y-3">
          <p className="text-[10px] text-gray-400 leading-relaxed">
            Chọn mã màu trơn bọc lót phía sau bối cảnh sản phẩm để bám phông.
          </p>
          <div className="flex items-center gap-2.5">
            <button 
              type="button" 
              onClick={handleStartColorPick} 
              className={`flex-grow flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-black rounded-lg border transition-all ${
                isColorPicking 
                  ? 'bg-emerald-900 border-emerald-500 text-white animate-pulse' 
                  : 'bg-slate-950 border-slate-800 hover:border-purple-500 text-purple-300'
              }`}
            >
              <EyeDropperIcon className="w-4 h-4 text-purple-400" />
              <span>{isColorPicking ? 'Đang bấm chọn màu...' : 'Eyedropper hút từ phôi'}</span>
            </button>
            <div className="relative">
              <input 
                type="color" 
                value={pickedColor || "#6366f1"} 
                onChange={(e) => {
                  setPickedColor(e.target.value);
                  setSelectedStyle(CUSTOM_COLOR_STYLE_ID);
                }}
                className="w-9 h-9 border-0 p-0 rounded-lg cursor-pointer bg-transparent" 
              />
            </div>
          </div>
          {pickedColor && (
            <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-lg border border-slate-850 text-xs text-gray-300">
              <span className="w-4 h-4 rounded" style={{ backgroundColor: pickedColor }}></span>
              <span className="font-mono">Mã màu: {pickedColor}</span>
              <button 
                type="button"
                onClick={() => { setPickedColor(null); setSelectedStyle(CATEGORIZED_STYLES[0].styles[0]); }} 
                className="ml-auto text-gray-500 hover:text-white"
              >
                Xóa
              </button>
            </div>
          )}
        </div>
      )}

      {/* FIXED BASE IMAGE FIELD */}
      <div className="pt-2 border-t border-slate-900 bg-slate-950/30 p-2.5 rounded-xl border border-purple-950/30">
        <span className="text-[10px] font-bold text-purple-400 block mb-1">🔒 LƯU TRỮ PHÔI NỀN CỐ ĐỊNH</span>
        <div 
          onDragOver={(e) => { e.preventDefault(); }} 
          onDrop={handleStyleImageDrop} 
          className="relative rounded-lg border border-dashed border-slate-850 bg-slate-950/50 p-2 text-center"
        >
          {styleImage ? (
            <div className="flex flex-col items-center">
              <div className="relative w-36 h-20 mb-2 rounded border border-purple-500/30 bg-slate-900 p-0.5 flex items-center justify-center">
                <img src={styleImage.url} alt="Style Base" className="max-w-full max-h-full object-contain rounded" />
                <button 
                  type="button"
                  onClick={handleRemoveStyleImage} 
                  className="absolute -top-1.5 -right-1.5 bg-slate-950 text-gray-400 hover:text-white rounded-full p-0.5 hover:bg-red-600 border border-slate-800 transition-colors shadow-lg" 
                  title="Xóa phôi nền"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5 w-full">
                <label className="flex items-center justify-center gap-1.5 text-[10px] text-gray-300 cursor-pointer p-1 rounded hover:bg-slate-900 select-none">
                  <input 
                    type="checkbox" 
                    checked={useStyleImageAsBase} 
                    onChange={(e) => setUseStyleImageAsBase(e.target.checked)} 
                    className="form-checkbox h-3.5 w-3.5 bg-slate-900 border-slate-700 rounded text-purple-500 cursor-pointer" 
                  />
                  <span>Khóa phôi nền này làm mẫu</span>
                </label>
                <button 
                  type="button" 
                  onClick={() => { setSelectedStyle(STYLE_IMAGE_ID); setCustomStyle(''); }} 
                  className={`w-full py-1 px-2 text-[9px] font-bold rounded transition-all ${
                    selectedStyle === STYLE_IMAGE_ID 
                      ? 'bg-purple-600 text-white ring-1 ring-purple-400' 
                      : 'bg-slate-900 hover:bg-slate-850 text-gray-300'
                  }`}
                >
                  Thử nghiệm bọc mẫu phôi nền này
                </button>
              </div>
            </div>
          ) : (
            <label htmlFor="style-image-upload" className="cursor-pointer text-center text-gray-400 hover:text-gray-200 transition-colors block py-3">
              <p className="text-[10px] font-bold text-purple-300">Tải lên Phôi Nền Cố Định Của Anh</p>
              <p className="text-[9px] text-gray-500 mt-0.5">Thả ảnh sườn nhà xưởng hay bàn tại đây</p>
            </label>
          )}
          <input id="style-image-upload" type="file" accept="image/*" className="hidden" onChange={handleStyleImageUpload} />
        </div>
      </div>
    </div>
  );
};


// NODE 4: DECORATIONS NODE
interface DecorationsNodeProps {
  productCategory: string;
  setProductCategory: (val: string) => void;
  customDecoration: string;
  setCustomDecoration: (val: string) => void;
  handleAddKeywordToDecor: (kw: string) => void;
  decorTab: 'library' | 'upload';
  setDecorTab: (val: 'library' | 'upload') => void;
  temporaryDecorImages: OriginalImage[];
  isDraggingTempDecor: boolean;
  handleTemporaryDecorUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleTemporaryDecorDrop: (e: React.DragEvent) => void;
  handleRemoveTemporaryDecor: (id: string) => void;
  userDecorCatalogue: DecorItem[];
  selectedCatalogueDecorIds: string[];
  isDraggingCatalogue: boolean;
  handleCatalogueDecorUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleCatalogueDecorDrop: (e: React.DragEvent) => void;
  handleRemoveCatalogueDecor: (id: string) => void;
  handleToggleCatalogueDecorSelection: (id: string) => void;
  handleSaveCatalogue: () => void;
  handleLoadCatalogue: (e: React.ChangeEvent<HTMLInputElement>) => void;
  catalogueUploadRef: React.RefObject<HTMLInputElement>;
}

export const DecorationsNode: React.FC<DecorationsNodeProps> = ({
  productCategory,
  setProductCategory,
  customDecoration,
  setCustomDecoration,
  handleAddKeywordToDecor,
  decorTab,
  setDecorTab,
  temporaryDecorImages,
  isDraggingTempDecor,
  handleTemporaryDecorUpload,
  handleTemporaryDecorDrop,
  handleRemoveTemporaryDecor,
  userDecorCatalogue,
  selectedCatalogueDecorIds,
  isDraggingCatalogue,
  handleCatalogueDecorUpload,
  handleCatalogueDecorDrop,
  handleRemoveCatalogueDecor,
  handleToggleCatalogueDecorSelection,
  handleSaveCatalogue,
  handleLoadCatalogue,
  catalogueUploadRef
}) => {
  return (
    <div className="p-4 space-y-4 no-drag">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <span className="text-xs text-pink-400 font-bold tracking-wider">THÊM VẬT TƯ DECOR TRANG TRÍ</span>
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-0.5">
          <span className="text-[9px] text-gray-500 uppercase font-black">Danh mục:</span>
          <select 
            value={productCategory}
            onChange={(e) => setProductCategory(e.target.value)}
            className="bg-transparent text-[10px] text-pink-300 font-black focus:outline-none cursor-pointer pr-1"
          >
            <option value="" className="bg-slate-900 text-gray-500">-- Trống --</option>
            {DECOR_SUGGESTIONS.map((s) => (
              <option key={s.category} value={s.category} className="bg-slate-900 text-gray-200">
                {s.icon} {s.category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Manual Keyword Area */}
      <div className="space-y-1.5">
        <textarea 
          value={customDecoration} 
          onChange={(e) => setCustomDecoration(e.target.value)} 
          placeholder="Mô tả decor phụ trợ (ví dụ: cánh hoa nhài mỏng rải rác bên cạnh sản phẩm, khói trầm sương khói bay nhẹ nhàng...)" 
          className="w-full p-2 bg-slate-950 border border-slate-850 rounded-lg text-xs text-gray-200 focus:ring-2 focus:ring-pink-500 focus:outline-none" 
          rows={2}
        />
        
        {productCategory && (
          <div className="bg-pink-950/10 border border-pink-900/20 rounded-lg p-2 space-y-1.5">
            <span className="text-[9px] font-bold text-pink-300 uppercase block">Gợi ý từ khóa decor:</span>
            <div className="flex flex-wrap gap-1">
              {DECOR_SUGGESTIONS.find(s => s.category === productCategory)?.keywords.map((kw) => {
                const alreadyHas = customDecoration.toLowerCase().includes(kw.toLowerCase());
                return (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => handleAddKeywordToDecor(kw)}
                    className={`text-[9px] px-2 py-0.5 rounded-full transition-all flex items-center font-bold ${
                      alreadyHas 
                        ? 'bg-slate-950 text-gray-600 border border-slate-900 cursor-not-allowed' 
                        : 'bg-pink-900/30 text-pink-200 border border-pink-800/40 hover:bg-pink-800/50 hover:text-white'
                    }`}
                    disabled={alreadyHas}
                  >
                    <span>+ {kw}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Custom upload Decor Tab selector */}
      <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 text-[10px]">
        <button 
          type="button" 
          onClick={() => setDecorTab('library')} 
          className={`w-1/2 py-1 font-bold rounded-lg ${decorTab === 'library' ? 'bg-pink-600 text-white' : 'text-gray-400'}`}
        >
          Decor Dùng Ngay
        </button>
        <button 
          type="button" 
          onClick={() => setDecorTab('upload')} 
          className={`w-1/2 py-1 font-bold rounded-lg ${decorTab === 'upload' ? 'bg-pink-600 text-white' : 'text-gray-400'}`}
        >
          Catalogue Decor ({userDecorCatalogue.length})
        </button>
      </div>

      {/* Catalogue import/export control panel (Always visible) */}
      <div className="flex items-center justify-between gap-1 text-[9px] font-bold bg-slate-950/40 p-2 rounded-xl border border-slate-900">
        <span className="text-gray-400 font-medium select-none">Quản lý Catalogue:</span>
        <div className="flex items-center gap-1.5">
          <button 
            type="button" 
            onClick={() => catalogueUploadRef.current?.click()} 
            className="px-2 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-gray-200 rounded active:scale-95 transition-all flex items-center gap-1" 
            title="Chọn tệp JSON từ máy tính"
          >
            📥 Tải File JSON
          </button>
          <button 
            type="button" 
            onClick={handleSaveCatalogue} 
            disabled={userDecorCatalogue.length === 0} 
            className="px-2 py-1.5 bg-pink-700 hover:bg-pink-600 text-white rounded disabled:opacity-40 active:scale-95 transition-all flex items-center gap-1"
            title="Lưu danh sách decor hiện tại thành tệp JSON"
          >
            📤 Lưu File JSON
          </button>
        </div>
        <input 
          type="file" 
          accept=".json,application/json" 
          className="hidden" 
          ref={catalogueUploadRef} 
          onClick={(e) => { (e.target as HTMLInputElement).value = ''; }}
          onChange={handleLoadCatalogue} 
        />
      </div>

      {decorTab === 'library' ? (
        <div className="space-y-2">
          <div 
            onDragOver={(e) => { e.preventDefault(); }} 
            onDrop={handleTemporaryDecorDrop} 
            className="min-h-[80px] bg-slate-950/60 border border-dashed border-slate-850 rounded-lg flex items-center justify-center p-2 hover:border-pink-500/50 transition-colors"
          >
            {temporaryDecorImages.length > 0 ? (
              <div className="w-full grid grid-cols-4 gap-1.5">
                {temporaryDecorImages.map((image) => (
                  <div key={image.id} className="relative aspect-square bg-slate-900 rounded overflow-hidden border border-slate-850 p-0.5">
                    <img src={image.url} alt="Decor" className="w-full h-full object-contain" />
                    <button 
                      type="button" 
                      onClick={() => handleRemoveTemporaryDecor(image.id)} 
                      className="absolute top-0.5 right-0.5 bg-slate-950 text-gray-500 hover:text-white rounded-full p-0.5 hover:bg-red-600 border border-slate-800"
                    >
                      <CloseIcon className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
                <label htmlFor="temp-decor-node-upload" className="cursor-pointer text-center text-gray-400 hover:text-white aspect-square flex flex-col items-center justify-center bg-slate-950 rounded hover:bg-slate-900 border border-slate-800 border-dashed">
                  <p className="text-sm">+</p>
                </label>
              </div>
            ) : (
              <label htmlFor="temp-decor-node-upload" className="cursor-pointer text-center text-gray-500 hover:text-gray-400 text-[10px] w-full block py-4">
                Thả ảnh PNG decor (hoặc tệp JSON catalogue) vào đây
              </label>
            )}
            <input id="temp-decor-node-upload" type="file" accept="image/*" className="hidden" onChange={handleTemporaryDecorUpload} multiple />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div 
            onDragOver={(e) => { e.preventDefault(); }} 
            onDrop={handleCatalogueDecorDrop} 
            className="min-h-[90px] bg-slate-950/60 border border-dashed border-slate-850 rounded-lg p-2 hover:border-pink-500/50 transition-colors"
          >
            {userDecorCatalogue.length > 0 ? (
              <div className="w-full grid grid-cols-4 gap-1.5">
                {userDecorCatalogue.map((image) => {
                  const isSelected = selectedCatalogueDecorIds.includes(image.id);
                  return (
                    <div 
                      key={image.id} 
                      className={`relative aspect-square bg-slate-900 rounded overflow-hidden p-0.5 cursor-pointer border ${
                        isSelected ? 'border-pink-500 ring-2 ring-pink-500/25' : 'border-slate-850'
                      }`}
                      onClick={() => handleToggleCatalogueDecorSelection(image.id)}
                    >
                      <img src={image.url} alt="Catalogue" className="w-full h-full object-contain" />
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); handleRemoveCatalogueDecor(image.id); }} 
                        className="absolute top-0.5 right-0.5 bg-slate-950 text-gray-500 hover:text-white rounded-full p-0.5 hover:bg-red-600 border border-slate-800"
                      >
                        <CloseIcon className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
                <label htmlFor="catalogue-decor-node-upload" className="cursor-pointer text-center text-gray-400 hover:text-white aspect-square flex flex-col items-center justify-center bg-slate-950 rounded hover:bg-slate-900 border border-slate-800 border-dashed">
                  <p className="text-sm">+</p>
                </label>
              </div>
            ) : (
              <label htmlFor="catalogue-decor-node-upload" className="cursor-pointer text-center text-gray-500 hover:text-gray-400 text-[10px] w-full block py-6">
                Kéo thả ảnh decor lưu vĩnh viễn vào Catalogue
              </label>
            )}
            <input id="catalogue-decor-node-upload" type="file" accept="image/*" className="hidden" onChange={handleCatalogueDecorUpload} multiple />
          </div>
        </div>
      )}
    </div>
  );
};


// NODE 5: GENERATOR NODE
interface GeneratorNodeProps {
  originalImagesLength: number;
  isLoading: boolean;
  workflow: 'background' | 'decor';
  finalStyle: string;
  hasDecorations: boolean;
  remainingQuota: number;
  usagePercentage: number;
  handleGenerate: () => void;
  selectedModel: string;
  selectedStyle: string;
  aspectRatio: string;
  shouldCleanImages: boolean;
  customDecoration: string;
  handleAnalyzeFeedback: () => void;
  isAnalyzingFeedback: boolean;
  shouldEnhanceAndRetouch?: boolean;
}

export const GeneratorNode: React.FC<GeneratorNodeProps> = ({
  originalImagesLength,
  isLoading,
  workflow,
  finalStyle,
  hasDecorations,
  remainingQuota,
  usagePercentage,
  handleGenerate,
  selectedModel,
  selectedStyle,
  aspectRatio,
  shouldCleanImages,
  customDecoration,
  handleAnalyzeFeedback,
  isAnalyzingFeedback,
  shouldEnhanceAndRetouch
}) => {
  const isGenerateDisabled = originalImagesLength === 0 || isLoading || (workflow === 'background' && !finalStyle) || (workflow === 'decor' && !hasDecorations) || remainingQuota <= 0;

  return (
    <div className="p-4 space-y-4">
      <div>
        <span className="text-xs text-amber-400 font-bold tracking-wider">XỬ LÝ PIPELINE & CỐ VẤN AI</span>
      </div>

      {/* Summary parameters status */}
      <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-850 text-[10px] text-gray-400 space-y-1.5 font-mono">
        <div className="flex justify-between border-b border-slate-900 pb-1">
          <span>Phôi sản phẩm:</span>
          <span className={originalImagesLength > 0 ? "text-emerald-400 font-bold" : "text-red-400"}>
            {originalImagesLength > 0 ? `${originalImagesLength} ảnh đã sẵn sàng` : "Trống (Cần tải)"}
          </span>
        </div>
        <div className="flex justify-between border-b border-slate-900 pb-1">
          <span>Mô hình AI:</span>
          <span className="text-blue-300 font-bold">{selectedModel.split('-image')[0]}</span>
        </div>
        <div className="flex justify-between border-b border-slate-900 pb-1">
          <span>Mẫu nền:</span>
          <span className="text-purple-300 font-bold truncate max-w-[180px]" title={selectedStyle}>
            {selectedStyle === CUSTOM_STYLE_ID ? "Mô tả bối cảnh tay" : selectedStyle}
          </span>
        </div>
        <div className="flex justify-between border-b border-slate-900 pb-1">
          <span>Retouch Studio:</span>
          <span className={shouldEnhanceAndRetouch ? "text-cyan-400 font-bold" : "text-gray-600"}>
            {shouldEnhanceAndRetouch ? "BẬT (TỐI ƯU SÂU)" : "TẮT"}
          </span>
        </div>
        <div className="flex justify-between border-b border-slate-900 pb-1">
          <span>Dọn dẹp phôi:</span>
          <span className={shouldCleanImages ? "text-emerald-400" : "text-gray-600"}>
            {shouldCleanImages ? "BẬT" : "TẮT"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Decor bổ sung:</span>
          <span className={customDecoration.trim() ? "text-pink-400" : "text-gray-600"}>
            {customDecoration.trim() ? "CÓ" : "KHÔNG"}
          </span>
        </div>
      </div>

      {/* Remaining Quota Meter */}
      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-900 space-y-1.5">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <div className="flex items-center gap-1">
            <BookmarkIcon className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-gray-400">Ảnh còn lại hôm nay:</span>
          </div>
          <span className="font-bold text-amber-400">{remainingQuota} / {DAILY_LIMIT}</span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-700 ease-out" 
            style={{ width: `${100 - usagePercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Main Action Buttons */}
      <div className="space-y-2 no-drag">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerateDisabled}
          className="w-full py-3 px-4 text-xs font-black text-white bg-gradient-to-br from-amber-500 via-orange-600 to-red-600 rounded-xl hover:from-amber-600 hover:to-red-700 shadow-lg shadow-orange-950/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:scale-95 disabled:transform-none flex items-center justify-center gap-1.5"
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>HỆ THỐNG ĐANG XỬ LÝ...</span>
            </>
          ) : (
            <>
              <SparklesIcon className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              <span>TẠO BỘ ẢNH PIPELINE</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleAnalyzeFeedback}
          disabled={isAnalyzingFeedback}
          className="w-full py-2 px-3 text-[10px] font-bold text-purple-300 bg-slate-950 border border-slate-850 rounded-xl hover:border-purple-600 transition-all duration-200 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1"
        >
          <SparklesIcon className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          <span>CỐ VẤN MỸ THUẬT AI</span>
        </button>
      </div>
    </div>
  );
};


// NODE 6: RESULTS & HISTORY NODE
interface ResultsNodeProps {
  generatedImages: HistoryItem[];
  groupedHistory: { sessionId: string; title: string; items: HistoryItem[] }[];
  isLoading: boolean;
  errorSelectionMode: boolean;
  setErrorSelectionMode: (val: boolean) => void;
  selectedErrorImageIds: string[];
  setSelectedErrorImageIds: (val: string[]) => void;
  handleRegenerateErrors: () => void;
  handleDownload: (url: string, name?: string) => void;
  handleUseAgain: (url: string) => void;
  handleZoom: (url: string) => void;
  ratings: Record<string, 'like' | 'dislike'>;
  handleRateImage: (id: string, rating: 'like' | 'dislike') => void;
  handleDownloadAll: () => void;
  handleDownloadZip: () => void;
  isZipping: boolean;
  handleDownloadZipForItems: (items: HistoryItem[], zipName: string, sessionId?: string) => void;
  handleDownloadAllForItems: (items: HistoryItem[]) => void;
  zippingSessionId: string | null;
}

// Inlined minimalist HistoryCard inside ResultsNode to simplify imports
interface LocalHistoryCardProps {
  item: HistoryItem;
  errorSelectionMode: boolean;
  isErrorSelected: boolean;
  onToggleErrorSelect: () => void;
  onUse: (url: string) => void;
  onDownload: () => void;
  onZoom: () => void;
  currentRating?: 'like' | 'dislike';
  onRate: (rating: 'like' | 'dislike') => void;
}

const LocalHistoryCard: React.FC<LocalHistoryCardProps> = ({
  item,
  errorSelectionMode,
  isErrorSelected,
  onToggleErrorSelect,
  onUse,
  onDownload,
  onZoom,
  currentRating,
  onRate
}) => {
  return (
    <div 
      className={`relative group/card aspect-square bg-slate-950/60 rounded-xl overflow-hidden border transition-all ${
        errorSelectionMode 
          ? 'cursor-pointer select-none border-slate-800' 
          : 'border-slate-850 hover:border-purple-500/50'
      } ${
        errorSelectionMode && isErrorSelected 
          ? 'border-red-500 ring-2 ring-red-500/35 scale-[0.98]' 
          : ''
      }`}
      onClick={() => {
        if (errorSelectionMode) onToggleErrorSelect();
      }}
    >
      <img src={item.imageUrl} alt="Kết quả" className="w-full h-full object-contain p-1" />

      {/* Ratings Buttons */}
      {!errorSelectionMode && (
        <div className="absolute top-1.5 left-1.5 z-10 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button 
            type="button"
            onClick={() => onRate('like')} 
            className={`p-1 rounded transition-colors ${currentRating === 'like' ? 'bg-emerald-600 text-white' : 'bg-slate-950/80 text-gray-400 hover:text-white'}`}
          >
            👍
          </button>
          <button 
            type="button"
            onClick={() => onRate('dislike')} 
            className={`p-1 rounded transition-colors ${currentRating === 'dislike' ? 'bg-red-600 text-white' : 'bg-slate-950/80 text-gray-400 hover:text-white'}`}
          >
            👎
          </button>
        </div>
      )}

      {/* Hover action icons */}
      {!errorSelectionMode && (
        <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); onUse(item.imageUrl); }} 
            className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-lg text-white border border-slate-800 shadow" 
            title="Dùng lại làm mẫu"
          >
            <ReuseIcon className="w-4 h-4" />
          </button>
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); onDownload(); }} 
            className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-lg text-white border border-slate-800 shadow" 
            title="Tải ảnh"
          >
            <DownloadIcon className="w-4 h-4" />
          </button>
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); onZoom(); }} 
            className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-lg text-white border border-slate-800 shadow" 
            title="Xem lớn"
          >
            <ZoomIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error filter indicator */}
      {errorSelectionMode && (
        <div className="absolute top-1.5 right-1.5">
          <div className={`px-1.5 py-0.5 rounded text-[8px] font-black tracking-wider ${isErrorSelected ? 'bg-red-600 text-white' : 'bg-slate-900 text-gray-500'}`}>
            {isErrorSelected ? 'LỖI 🔴' : 'LỌC 🔎'}
          </div>
        </div>
      )}
    </div>
  );
};

export const ResultsNode: React.FC<ResultsNodeProps> = ({
  generatedImages,
  groupedHistory,
  isLoading,
  errorSelectionMode,
  setErrorSelectionMode,
  selectedErrorImageIds,
  setSelectedErrorImageIds,
  handleRegenerateErrors,
  handleDownload,
  handleUseAgain,
  handleZoom,
  ratings,
  handleRateImage,
  handleDownloadAll,
  handleDownloadZip,
  isZipping,
  handleDownloadZipForItems,
  handleDownloadAllForItems,
  zippingSessionId
}) => {
  return (
    <div className="p-4 space-y-4 no-drag flex flex-col h-full">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-xs text-rose-400 font-bold tracking-wider">THƯ VIỆN KẾT QUẢ SƯU TẬP</span>
        
        {generatedImages.length > 0 && !isLoading && (
          <div className="flex items-center gap-1.5 text-[10px]">
            <button 
              type="button" 
              onClick={() => {
                setErrorSelectionMode(!errorSelectionMode);
                setSelectedErrorImageIds([]);
              }}
              className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 transition-colors ${
                errorSelectionMode 
                  ? 'bg-red-950 text-red-400 border-red-500' 
                  : 'bg-slate-950 text-gray-400 border-slate-800 hover:border-red-900'
              }`}
            >
              <AlertTriangleIcon className="w-3.5 h-3.5 text-red-500" />
              <span>{errorSelectionMode ? 'Hủy' : 'Báo Lỗi'}</span>
            </button>
            
            {errorSelectionMode && selectedErrorImageIds.length > 0 && (
              <button 
                type="button" 
                onClick={handleRegenerateErrors}
                className="px-2 py-1 bg-red-600 text-white rounded-lg hover:bg-red-500 font-black animate-pulse"
              >
                Tạo lại ({selectedErrorImageIds.length})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Global Zip/Folder Downloader controls */}
      {generatedImages.length > 0 && !isLoading && !errorSelectionMode && (
        <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
          <button 
            type="button" 
            onClick={handleDownloadAll} 
            className="py-1.5 bg-slate-950 border border-slate-800 hover:border-rose-500 hover:text-white rounded-lg text-gray-300 flex items-center justify-center gap-1 shadow"
          >
            💾 Lưu Folder Ảnh
          </button>
          <button 
            type="button" 
            onClick={handleDownloadZip} 
            disabled={isZipping}
            className="py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg flex items-center justify-center gap-1 shadow disabled:opacity-40"
          >
            {isZipping ? 'Đang nén ZIP...' : '📦 Tải File .ZIP'}
          </button>
        </div>
      )}

      {/* Internally scrollable results segment */}
      <div className="flex-grow max-h-[480px] overflow-y-auto pr-1 space-y-4 custom-scrollbar">
        {groupedHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
            <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center border border-slate-850 text-gray-600">
              🖼️
            </div>
            <p className="text-xs font-bold text-gray-500">Chưa có ảnh kết quả nào trong bối cảnh</p>
            <p className="text-[9px] text-gray-600 max-w-[200px] leading-relaxed">Hãy nạp phôi sản phẩm gốc, cấu hình bối cảnh và bấm "Tạo Bộ Ảnh Pipeline" để nhận kết quả ngay lập giờ.</p>
          </div>
        ) : (
          groupedHistory.map(group => (
            <div key={group.sessionId} className="space-y-3 border border-slate-900 bg-slate-950/20 p-3 rounded-xl">
              <div className="flex items-center justify-between gap-2 border-b border-slate-900/60 pb-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-rose-400 bg-rose-950/30 border border-rose-900/30 px-2 py-0.5 rounded-md tracking-wide uppercase">{group.title}</span>
                  <span className="text-[9px] text-gray-500 font-mono">({group.items.length} ảnh)</span>
                </div>
                {!errorSelectionMode && (
                  <div className="flex items-center gap-1.5 text-[9px] font-bold">
                    <button
                      type="button"
                      onClick={() => handleDownloadAllForItems(group.items)}
                      className="px-2 py-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/50 text-gray-300 rounded-lg flex items-center gap-1 transition-all"
                      title="Lưu tất cả ảnh của phiên này về máy tính"
                    >
                      💾 Lưu Folder
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadZipForItems(group.items, `ket-qua-phien-tao-${group.sessionId}`, group.sessionId)}
                      disabled={zippingSessionId === group.sessionId}
                      className="px-2 py-1 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-950 disabled:text-rose-400 text-white rounded-lg flex items-center gap-1 transition-all"
                      title="Tải tệp ZIP chứa toàn bộ ảnh của phiên này"
                    >
                      {zippingSessionId === group.sessionId ? '⏳ Đang nén...' : '📦 Tải ZIP'}
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {group.items.map(item => {
                  const isSelected = selectedErrorImageIds.includes(item.id);
                  return (
                    <LocalHistoryCard 
                      key={item.id} 
                      item={item} 
                      errorSelectionMode={errorSelectionMode}
                      isErrorSelected={isSelected}
                      onToggleErrorSelect={() => {
                        setSelectedErrorImageIds(
                          isSelected 
                            ? selectedErrorImageIds.filter(id => id !== item.id)
                            : [...selectedErrorImageIds, item.id]
                        );
                      }}
                      onUse={handleUseAgain}
                      onDownload={() => handleDownload(item.imageUrl, item.originalName)}
                      onZoom={() => handleZoom(item.imageUrl)}
                      currentRating={ratings[item.id]}
                      onRate={(rating) => handleRateImage(item.id, rating)}
                    />
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// NODE 4.5: ENHANCE & STUDIO RETOUCH NODE
interface EnhanceRetouchNodeProps {
  shouldEnhanceAndRetouch: boolean;
  setShouldEnhanceAndRetouch: (val: boolean) => void;
}

export const EnhanceRetouchNode: React.FC<EnhanceRetouchNodeProps> = ({
  shouldEnhanceAndRetouch,
  setShouldEnhanceAndRetouch
}) => {
  return (
    <div className="p-4 space-y-3.5 no-drag flex flex-col h-full">
      <div className="flex justify-between items-center">
        <span className="text-xs text-indigo-400 font-bold tracking-wider uppercase">CẢI THIỆN HÌNH ẢNH & RETOUCH STUDIO</span>
        <span className={`text-[9px] border px-2 py-0.5 rounded font-mono font-bold uppercase transition-colors ${
          shouldEnhanceAndRetouch 
            ? 'bg-cyan-950 text-cyan-300 border-cyan-800' 
            : 'bg-slate-950 text-gray-500 border-slate-800'
        }`}>
          {shouldEnhanceAndRetouch ? 'BẬT' : 'TẮT'}
        </span>
      </div>

      <div className="text-[11px] text-gray-300 leading-relaxed bg-indigo-950/20 border border-indigo-900/30 p-3 rounded-xl space-y-1.5">
        <div className="flex items-center gap-2 text-indigo-300 font-bold">
          <SparklesIcon className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Tiện ích Cải thiện Hình ảnh & Studio Retouch</span>
        </div>
        <p className="text-[10px] text-gray-400 leading-relaxed">
          Tự động thêm câu lệnh chuyên sâu: Nhận diện thông minh, xóa bụi bẩn/dấu vân tay, tẩy vết rỉ sét kim loại, khử bóng chói, xử lý màu đen chân thực, làm sáng da tay chuẩn châu Âu và làm rõ chữ nhãn mác sản phẩm.
        </p>
      </div>

      {/* Main Toggle Switch Button */}
      <button
        type="button"
        onClick={() => setShouldEnhanceAndRetouch(!shouldEnhanceAndRetouch)}
        className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-between border transition-all duration-200 cursor-pointer ${
          shouldEnhanceAndRetouch
            ? 'bg-gradient-to-r from-cyan-950 via-indigo-950 to-purple-950 border-cyan-500/80 text-white shadow-[0_0_20px_rgba(6,182,212,0.25)] ring-1 ring-cyan-500/40'
            : 'bg-slate-950/60 border-slate-800 text-gray-400 hover:border-slate-700 hover:text-gray-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className={`w-4 h-4 rounded-md flex items-center justify-center border text-[10px] transition-all ${
            shouldEnhanceAndRetouch ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-black' : 'border-slate-700 bg-slate-900'
          }`}>
            {shouldEnhanceAndRetouch ? '✓' : ''}
          </div>
          <span className="font-bold">Kích hoạt Cải thiện & Studio Retouch</span>
        </div>

        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
          shouldEnhanceAndRetouch
            ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-200'
            : 'bg-slate-900 border-slate-800 text-gray-500'
        }`}>
          {shouldEnhanceAndRetouch ? 'BẬT' : 'TẮT'}
        </span>
      </button>

      {/* Feature Capabilities Pills */}
      <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono text-gray-400 pt-1">
        <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-900 flex items-center gap-1.5">
          <span>✨</span> <span>Xóa vết bẩn & rỉ sét</span>
        </div>
        <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-900 flex items-center gap-1.5">
          <span>💡</span> <span>Khử chói & lóa sáng</span>
        </div>
        <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-900 flex items-center gap-1.5">
          <span>🖤</span> <span>Màu đen sâu thẳm</span>
        </div>
        <div className="p-1.5 rounded-lg bg-slate-950/40 border border-slate-900 flex items-center gap-1.5">
          <span>✋</span> <span>Da tay sáng Châu Âu</span>
        </div>
      </div>
    </div>
  );
};
