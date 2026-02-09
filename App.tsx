
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Layers, Download, RefreshCcw, Trash2, History as HistoryIcon, LogIn, Sparkles, CreditCard, Check, Zap } from 'lucide-react';
import { Uploader } from './components/Uploader';
import { Button } from './components/Button';
import { ComparisonSlider } from './components/ComparisonSlider';
import { processImageWithGemini } from './services/geminiService';
import { ImageState, HistoryItem } from './types';

const App: React.FC = () => {
  const [imageState, setImageState] = useState<ImageState>({
    original: null,
    processed: null,
    isProcessing: false,
    error: null
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'remove' | 'replace'>('remove');
  const [replacementPrompt, setReplacementPrompt] = useState('');
  
  // Usage tracking for free tier simulation
  const [removalsCount, setRemovalsCount] = useState(0);
  
  const historyRef = useRef<HTMLDivElement>(null);
  const pricingRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('clearcut_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
        setRemovalsCount(parsed.length);
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const saveToHistory = useCallback((original: string, processed: string) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      original,
      processed,
      timestamp: Date.now()
    };
    const newHistory = [newItem, ...history].slice(0, 10);
    setHistory(newHistory);
    setRemovalsCount(prev => prev + 1);
    localStorage.setItem('clearcut_history', JSON.stringify(newHistory));
  }, [history]);

  const handleUpload = (base64: string) => {
    setImageState({ original: base64, processed: null, isProcessing: false, error: null });
  };

  const processImage = async () => {
    if (!imageState.original) return;
    
    // Simple mock logic for free tier limit check
    if (removalsCount >= 3) {
      setImageState(prev => ({ 
        ...prev, 
        error: "Free tier limit reached. Please upgrade to Unlimited for further processing." 
      }));
      scrollToPricing();
      return;
    }

    setImageState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      const result = await processImageWithGemini(
        imageState.original, 
        activeTab,
        activeTab === 'replace' ? replacementPrompt : undefined
      );
      setImageState(prev => ({ ...prev, processed: result, isProcessing: false }));
      saveToHistory(imageState.original, result);
    } catch (err: any) {
      setImageState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        error: err.message || "Failed to process image." 
      }));
    }
  };

  const handleDownload = () => {
    if (!imageState.processed) return;
    const link = document.createElement('a');
    link.href = imageState.processed;
    link.download = `br-asset-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearCurrent = () => {
    setImageState({ original: null, processed: null, isProcessing: false, error: null });
  };

  const scrollToHistory = () => {
    historyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToPricing = () => {
    pricingRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header / Nav */}
      <header className="px-6 md:px-10 py-8 flex justify-center sticky top-0 z-50">
        <div className="w-full max-w-6xl glass-card px-8 py-4 flex items-center justify-between border-white/5 bg-black/40 backdrop-blur-xl">
          <div className="flex items-center gap-3 cursor-pointer" onClick={clearCurrent}>
            <div className="flex gap-0.5">
              <div className="w-1.5 h-6 bg-orange-400 rounded-sm"></div>
              <div className="w-1.5 h-6 bg-blue-400 rounded-sm"></div>
              <div className="w-1.5 h-6 bg-purple-400 rounded-sm"></div>
              <div className="w-1.5 h-6 bg-pink-400 rounded-sm"></div>
            </div>
            <span className="text-xl font-bold tracking-tight hidden sm:inline">Background Remover</span>
            <span className="text-xl font-bold tracking-tight sm:hidden">BR</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" className="hidden md:flex" onClick={scrollToPricing}>
              Pricing
            </Button>
            <Button variant="ghost" className="!px-3" onClick={scrollToHistory} title="View Neural Archive">
              <HistoryIcon className="w-4 h-4 mr-0 sm:mr-2" />
              <span className="hidden sm:inline">History</span>
            </Button>
            <Button variant="outline" className="!px-4">
              <span className="hidden sm:inline mr-2">Log In</span> <LogIn className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Tool Area */}
      <main className="max-w-7xl mx-auto px-6 mt-12">
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-1 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6">
            QUICK AND EASY BACKGROUND REMOVER
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight leading-[1.1]">
            Remove backgrounds. <br />
            <span className="text-slate-500">Keep perfection.</span>
          </h1>
          <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed font-medium">
            One-click background removal with studio-quality results. Instantly isolate any subject with crisp edges and zero manual cleanup—perfect for fast, professional design workflow
          </p>
          
          {removalsCount < 3 && (
            <div className="mt-8 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <Zap className="w-3 h-3 text-orange-400" />
              Free Uses Remaining: {3 - removalsCount}
            </div>
          )}
        </div>

        {!imageState.original ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            <Uploader onUpload={handleUpload} />
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-500">
             {/* Preview Card */}
             <div className="lg:col-span-8 glass-card p-8 border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse"></div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Neural Workspace</span>
                  </div>
                  <button 
                    onClick={clearCurrent} 
                    className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {imageState.processed ? (
                  <div className="rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 group">
                    <ComparisonSlider original={imageState.original} processed={imageState.processed} />
                  </div>
                ) : (
                  <div className="relative aspect-video rounded-[2rem] overflow-hidden bg-white/[0.02] border border-white/5 flex items-center justify-center">
                    <img src={imageState.original} className="w-full h-full object-contain opacity-40 blur-sm" alt="Source" />
                    {imageState.isProcessing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-black/40 backdrop-blur-md">
                        <div className="relative">
                          <div className="w-16 h-16 border-[3px] border-white/10 border-t-white rounded-full animate-spin"></div>
                          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-orange-400" />
                        </div>
                        <div className="text-center">
                          <p className="text-xl font-bold mb-1 tracking-tight">Processing Pixels</p>
                          <p className="text-sm font-medium text-slate-500">Executing neural edge detection...</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
             </div>

             {/* Sidebar Control Card */}
             <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="glass-card p-8 border-white/5 bg-white/[0.02]">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6">Isolation Controls</h3>
                  
                  <div className="flex gap-2 p-1 bg-white/5 rounded-full mb-8 border border-white/5">
                    <button 
                      onClick={() => setActiveTab('remove')}
                      className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all duration-300 ${activeTab === 'remove' ? 'bg-white text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                      Extraction
                    </button>
                    <button 
                      onClick={() => setActiveTab('replace')}
                      className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all duration-300 ${activeTab === 'replace' ? 'bg-white text-black shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                      Replacement
                    </button>
                  </div>

                  {activeTab === 'replace' && (
                    <div className="mb-8 space-y-3 animate-in fade-in slide-in-from-right-4">
                      <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Environment Prompt</label>
                      <textarea 
                        value={replacementPrompt}
                        onChange={(e) => setReplacementPrompt(e.target.value)}
                        placeholder="Define the new background..."
                        className="w-full bg-white/[0.02] border border-white/10 rounded-2xl p-4 text-sm focus:border-white/30 outline-none min-h-[120px] resize-none text-white placeholder:text-slate-700 transition-colors"
                      />
                    </div>
                  )}

                  <div className="space-y-4">
                    {!imageState.processed ? (
                      <Button onClick={processImage} isLoading={imageState.isProcessing} className="w-full py-4 text-base font-bold shadow-[0_10px_30px_rgba(255,255,255,0.05)]">
                        Execute Extraction
                      </Button>
                    ) : (
                      <>
                        <Button onClick={handleDownload} className="w-full py-4 text-base font-bold">
                          <Download className="w-5 h-5" /> Download Result
                        </Button>
                        <Button onClick={processImage} variant="secondary" isLoading={imageState.isProcessing} className="w-full">
                          <RefreshCcw className="w-4 h-4" /> Re-isolate
                        </Button>
                      </>
                    )}
                  </div>

                  {imageState.error && (
                    <div className="mt-6 p-4 bg-red-500/5 border border-red-500/10 rounded-2xl text-red-500 text-xs font-bold text-center">
                      {imageState.error}
                      {removalsCount >= 3 && (
                        <button onClick={scrollToPricing} className="block w-full mt-2 underline opacity-80 hover:opacity-100">See Pricing</button>
                      )}
                    </div>
                  )}
                </div>

                {/* Micro History Card */}
                {history.length > 0 && (
                  <div ref={historyRef} className="glass-card p-6 border-white/5 bg-white/[0.02] scroll-mt-32">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Neural Archive</h4>
                      <HistoryIcon className="w-4 h-4 text-slate-700" />
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {history.slice(0, 4).map((item) => (
                        <div 
                          key={item.id} 
                          onClick={() => setImageState({ original: item.original, processed: item.processed, isProcessing: false, error: null })}
                          className="aspect-square rounded-xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/20 transition-all bg-white/[0.02] checkerboard group"
                        >
                          <img src={item.processed} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Thumb" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
             </div>
          </div>
        )}
      </main>

      {/* Pricing Section */}
      <section ref={pricingRef} className="max-w-6xl mx-auto px-6 mt-40 scroll-mt-32">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 tracking-tight">Simple Pricing</h2>
          <p className="text-slate-500 max-w-lg mx-auto font-medium">
            Start free or power your entire workflow with our unlimited neural isolation plan.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <div className="glass-card p-10 border-white/5 flex flex-col bg-white/[0.01]">
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-2">Starter</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-slate-500 text-sm font-medium">/month</span>
              </div>
            </div>
            
            <ul className="space-y-4 mb-12 flex-grow">
              <li className="flex items-center gap-3 text-sm text-slate-400">
                <Check className="w-4 h-4 text-slate-600" /> 3 Background Removals
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-400">
                <Check className="w-4 h-4 text-slate-600" /> Neural Edge Detection
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-400">
                <Check className="w-4 h-4 text-slate-600" /> Standard Exports
              </li>
              <li className="flex items-center gap-3 text-sm text-slate-700 opacity-50">
                <Check className="w-4 h-4" /> AI Background Replacement
              </li>
            </ul>
            
            <Button variant="outline" className="w-full py-4 opacity-50 cursor-default">
              Current Plan
            </Button>
          </div>

          {/* Unlimited Tier */}
          <div className="glass-card p-10 border-orange-400/20 relative overflow-hidden flex flex-col bg-white/[0.03] glow-orange">
            <div className="absolute top-0 right-0 px-4 py-1 bg-orange-400 text-black text-[10px] font-bold uppercase tracking-widest rounded-bl-xl">
              Recommended
            </div>
            
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-2">Unlimited</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">$12</span>
                <span className="text-slate-500 text-sm font-medium">/month</span>
              </div>
            </div>
            
            <ul className="space-y-4 mb-12 flex-grow">
              <li className="flex items-center gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-orange-400" /> Unlimited Removals
              </li>
              <li className="flex items-center gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-orange-400" /> Professional Replacement Tools
              </li>
              <li className="flex items-center gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-orange-400" /> High-Resolution Exports
              </li>
              <li className="flex items-center gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-orange-400" /> Priority Neural Access
              </li>
              <li className="flex items-center gap-3 text-sm text-white">
                <Check className="w-4 h-4 text-orange-400" /> Commercial Usage Rights
              </li>
            </ul>
            
            <Button className="w-full py-4 !bg-orange-400 !text-black hover:!bg-orange-300 font-bold shadow-[0_10px_30px_rgba(251,146,60,0.2)]">
              Upgrade to Unlimited
            </Button>
          </div>
        </div>
      </section>

      {/* Footer Minimal */}
      <footer className="mt-40 py-12 px-10 border-t border-white/5">
         <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-3 opacity-20 hover:opacity-100 transition-opacity cursor-pointer" onClick={clearCurrent}>
              <div className="flex gap-0.5">
                {[1,2,3,4].map(i => <div key={i} className="w-1 h-4 bg-slate-400 rounded-sm"></div>)}
              </div>
              <span className="font-bold tracking-tight">Background Remover</span>
            </div>
            <div className="flex gap-12 text-[10px] font-bold uppercase tracking-[0.25em] text-slate-600">
               <a href="#" className="hover:text-white transition-colors">Documentation</a>
               <a href="#" className="hover:text-white transition-colors">Privacy</a>
               <a href="#" className="hover:text-white transition-colors">Terms</a>
               <a href="#" className="hover:text-white transition-colors">Safety</a>
            </div>
            <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">© 2024 BACKGROUND REMOVER SYSTEMS</p>
         </div>
      </footer>
    </div>
  );
};

export default App;
