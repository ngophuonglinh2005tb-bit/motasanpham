/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  ShoppingBag, 
  Sparkles, 
  Copy, 
  Check, 
  Code, 
  FileText, 
  RefreshCw,
  Plus,
  Trash2,
  Search,
  Zap,
  Layout
} from 'lucide-react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ProductInfo {
  name: string;
  features: string[];
  benefits: string;
  seoKeywords: string;
}

interface GeneratedDescription {
  id: string;
  title: string;
  content: string;
  html: string;
}

export default function App() {
  const [product, setProduct] = useState<ProductInfo>({
    name: '',
    features: [''],
    benefits: '',
    seoKeywords: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<GeneratedDescription[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'html'>('preview');

  const handleAddFeature = () => {
    setProduct(prev => ({ ...prev, features: [...prev.features, ''] }));
  };

  const handleRemoveFeature = (index: number) => {
    setProduct(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...product.features];
    newFeatures[index] = value;
    setProduct(prev => ({ ...prev, features: newFeatures }));
  };

  const generateDescriptions = async () => {
    if (!product.name || product.features.every(f => !f)) return;
    
    setIsGenerating(true);
    setResults([]);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const prompt = `
        Tạo 3 phiên bản mô tả sản phẩm e-commerce hấp dẫn cho sản phẩm sau:
        Tên sản phẩm: ${product.name}
        Tính năng chính: ${product.features.filter(f => f).join(', ')}
        Lợi ích cho khách hàng: ${product.benefits}
        Từ khóa SEO mục tiêu: ${product.seoKeywords}

        Yêu cầu cho mỗi phiên bản:
        1. Tiêu đề thu hút.
        2. Đoạn văn mở đầu khơi gợi nhu cầu.
        3. Danh sách gạch đầu dòng các tính năng nổi bật.
        4. Đoạn văn nhấn mạnh lợi ích cốt lõi.
        5. Tích hợp các từ khóa SEO một cách tự nhiên.
        6. Định dạng bằng Markdown.
        7. Mỗi phiên bản nên có phong cách khác nhau (ví dụ: Chuyên nghiệp, Năng động, Kể chuyện).

        Trả về kết quả dưới dạng JSON array gồm các object có cấu trúc:
        { "title": "Tên phong cách", "content": "Nội dung markdown", "html": "Nội dung HTML đơn giản tương ứng" }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                html: { type: Type.STRING }
              },
              required: ["title", "content", "html"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || '[]');
      setResults(data.map((item: any, index: number) => ({
        ...item,
        id: `desc-${Date.now()}-${index}`
      })));
    } catch (error) {
      console.error("Error generating descriptions:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-indigo-200 shadow-lg"
            >
              <ShoppingBag size={20} />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">AI Product Copy</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">E-commerce Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setResults([]);
                setProduct({ name: '', features: [''], benefits: '', seoKeywords: '' });
              }}
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors font-medium"
            >
              Làm mới
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Input Form */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="text-indigo-600" size={20} />
                <h2 className="font-semibold text-slate-900">Thông tin sản phẩm</h2>
              </div>

              <div className="space-y-5">
                {/* Product Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tên sản phẩm</label>
                  <input 
                    type="text"
                    value={product.name}
                    onChange={(e) => setProduct({...product, name: e.target.value})}
                    placeholder="Ví dụ: Tai nghe chống ồn Sony WH-1000XM5"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>

                {/* Features */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Tính năng chính</label>
                    <button 
                      onClick={handleAddFeature}
                      className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 text-xs font-bold"
                    >
                      <Plus size={14} /> Thêm
                    </button>
                  </div>
                  <div className="space-y-2">
                    <AnimatePresence mode="popLayout">
                      {product.features.map((feature, index) => (
                        <motion.div 
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex gap-2"
                        >
                          <input 
                            type="text"
                            value={feature}
                            onChange={(e) => handleFeatureChange(index, e.target.value)}
                            placeholder={`Tính năng ${index + 1}`}
                            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                          />
                          {product.features.length > 1 && (
                            <button 
                              onClick={() => handleRemoveFeature(index)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Benefits */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Lợi ích cho khách hàng</label>
                  <textarea 
                    value={product.benefits}
                    onChange={(e) => setProduct({...product, benefits: e.target.value})}
                    placeholder="Khách hàng sẽ nhận được gì? (Ví dụ: Tập trung làm việc tuyệt đối, thoải mái đeo cả ngày...)"
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm resize-none"
                  />
                </div>

                {/* SEO Keywords */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Search size={14} /> Từ khóa SEO
                  </label>
                  <input 
                    type="text"
                    value={product.seoKeywords}
                    onChange={(e) => setProduct({...product, seoKeywords: e.target.value})}
                    placeholder="Ví dụ: tai nghe sony, chống ồn chủ động, âm thanh hi-res"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
                  />
                </div>

                <button 
                  onClick={generateDescriptions}
                  disabled={isGenerating || !product.name}
                  className={cn(
                    "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg",
                    isGenerating 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none" 
                      : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 active:scale-[0.98]"
                  )}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="animate-spin" size={20} />
                      Đang sáng tạo...
                    </>
                  ) : (
                    <>
                      <Zap size={20} />
                      Tạo mô tả sản phẩm
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>

          {/* Results Area */}
          <div className="lg:col-span-7 space-y-6">
            <AnimatePresence mode="wait">
              {!results.length && !isGenerating ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border-2 border-dashed border-slate-200"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                    <Layout size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Chưa có nội dung nào</h3>
                  <p className="text-slate-500 max-w-xs">Điền thông tin bên trái và nhấn nút để AI giúp bạn viết mô tả sản phẩm chuyên nghiệp.</p>
                </motion.div>
              ) : isGenerating ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
                      <div className="h-6 w-32 bg-slate-100 rounded mb-4"></div>
                      <div className="space-y-3">
                        <div className="h-4 w-full bg-slate-50 rounded"></div>
                        <div className="h-4 w-5/6 bg-slate-50 rounded"></div>
                        <div className="h-4 w-4/6 bg-slate-50 rounded"></div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="text-indigo-600" size={24} />
                      Các phiên bản gợi ý
                    </h2>
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                      <button 
                        onClick={() => setViewMode('preview')}
                        className={cn(
                          "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all",
                          viewMode === 'preview' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        <FileText size={14} /> Xem trước
                      </button>
                      <button 
                        onClick={() => setViewMode('html')}
                        className={cn(
                          "px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-1.5 transition-all",
                          viewMode === 'html' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                        )}
                      >
                        <Code size={14} /> HTML
                      </button>
                    </div>
                  </div>

                  {results.map((result, index) => (
                    <motion.div 
                      key={result.id} 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group"
                    >
                      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-widest rounded">
                            {result.title}
                          </span>
                        </div>
                        <button 
                          onClick={() => copyToClipboard(viewMode === 'preview' ? result.content : result.html, result.id)}
                          className={cn(
                            "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all",
                            copiedId === result.id 
                              ? "bg-emerald-50 text-emerald-600" 
                              : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
                          )}
                        >
                          {copiedId === result.id ? (
                            <>
                              <Check size={14} /> Đã sao chép
                            </>
                          ) : (
                            <>
                              <Copy size={14} /> Sao chép {viewMode === 'html' ? 'HTML' : ''}
                            </>
                          )}
                        </button>
                      </div>
                      
                      <div className="p-6">
                        {viewMode === 'preview' ? (
                          <div className="markdown-body prose prose-slate max-w-none">
                            <Markdown>{result.content}</Markdown>
                          </div>
                        ) : (
                          <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
                            <pre className="text-emerald-400 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                              {result.html}
                            </pre>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-400">
            &copy; 2026 AI Product Copy Generator. Sức mạnh bởi Google Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
}


