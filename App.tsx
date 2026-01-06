
import React, { useState, useEffect, useCallback } from 'react';
import { Settings, Calculator, ChevronLeft, ChevronRight, X, Lightbulb, BookOpen, Languages } from 'lucide-react';
import CircleGrid from './components/CircleGrid';
import BranchDiagram from './components/BranchDiagram';
import { getMathExplanation } from './services/geminiService';
import { MathState, ExplanationResponse, Language } from './types';

// Main Application Component for Make-Ten Math Visualization
const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en'); // Default to English
  const [state, setState] = useState<MathState>({
    num1: 8,
    num2: 5,
    borrowed: 0
  });

  const [explanation, setExplanation] = useState<ExplanationResponse | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showConfig, setShowConfig] = useState(true);

  const t = {
    zh: {
      title: "凑十法演示助手",
      changeBtn: "换题",
      stepBtn: "解析步骤",
      loading: "生成中",
      hint1: "凑齐 10 个啦！观察下面的枝形图变化。",
      hint2: (n1: number) => `帮左边的 ${n1} 凑齐 10 个`,
      configTitle: "更换题目",
      confirm: "确定",
      panelTitle: "凑十法解析",
      panelTip: "小贴士"
    },
    en: {
      title: "Make-Ten Assistant",
      changeBtn: "Change Problem",
      stepBtn: "Show Steps",
      loading: "Analyzing",
      hint1: "Made 10! Look at the diagram below.",
      hint2: (n1: number) => `Help the left side (${n1}) reach 10`,
      configTitle: "New Problem",
      confirm: "OK",
      panelTitle: "Make-Ten Analysis",
      panelTip: "Tips"
    }
  }[lang];

  const updateAddend = (key: 'num1' | 'num2', val: number) => {
    const clampedVal = Math.max(1, Math.min(9, val));
    setState(prev => ({ ...prev, [key]: clampedVal, borrowed: 0 }));
  };

  const handleLeftClick = (isBorrowed: boolean) => {
    if (isBorrowed && state.borrowed > 0) {
      setState(prev => ({ ...prev, borrowed: prev.borrowed - 1 }));
    }
  };

  const handleRightClick = () => {
    const currentTotalLeft = state.num1 + state.borrowed;
    if (currentTotalLeft < 10 && state.borrowed < state.num2) {
      setState(prev => ({ ...prev, borrowed: prev.borrowed + 1 }));
    }
  };

  const fetchAIExplanation = useCallback(async () => {
    setLoadingAI(true);
    try {
      const data = await getMathExplanation(state.num1, state.num2, lang);
      setExplanation(data);
    } catch (error) {
      console.error("Failed to fetch math explanation:", error);
    } finally {
      setLoadingAI(false);
    }
  }, [state.num1, state.num2, lang]);

  const isMakeTenComplete = (state.num1 + state.borrowed) === 10;

  return (
    <div className="w-full h-screen bg-slate-50 flex flex-col p-3 md:p-5 overflow-hidden select-none">
      {/* Top Header & Controls */}
      <div className="flex justify-between items-center mb-3 px-4 shrink-0">
        <div className="flex items-center gap-2">
           <Calculator size={24} className="text-blue-600" />
           <h1 className="text-xl font-black text-slate-800 kids-font tracking-tight">{t.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1 rounded-xl shadow-sm">
            <Languages size={16} className="text-slate-400" />
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value as Language)}
              className="bg-transparent text-sm font-bold text-slate-600 focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="zh">中</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowConfig(true)}
              className="flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-bold border-2 border-slate-100 transition-all shadow-sm"
            >
              <Settings size={16} />
              <span>{t.changeBtn}</span>
            </button>
            <button 
              onClick={fetchAIExplanation}
              disabled={loadingAI}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-3 py-1.5 rounded-lg text-sm font-bold transition-all shadow-md"
            >
              <BookOpen size={16} />
              <span>{loadingAI ? t.loading : t.stepBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-3 overflow-hidden min-h-0">
        
        {/* Top: Circle Interaction Area - Horizontal and Compact */}
        <div className="flex-none flex flex-col items-center justify-center gap-2 bg-white rounded-[32px] p-4 border-2 border-slate-100 shadow-sm relative overflow-hidden">
          <div className="flex gap-4 md:gap-10 items-center scale-90 md:scale-100 transition-transform origin-center">
            <CircleGrid 
              count={state.num1 + state.borrowed} 
              total={10} 
              color="bg-blue-600" 
              label="Left" 
              highlightCount={state.borrowed}
              baseCount={state.num1}
              onCircleClick={handleLeftClick}
              isLocked={isMakeTenComplete}
              lang={lang}
            />
            
            <div className={`text-2xl font-black transition-all duration-500 ${isMakeTenComplete ? 'text-green-500 scale-125' : 'text-slate-200'}`}>
              {isMakeTenComplete ? "✓" : "→"}
            </div>

            <CircleGrid 
              count={state.num2 - state.borrowed} 
              total={10} 
              color="bg-orange-500" 
              label="Right" 
              onCircleClick={handleRightClick}
              lang={lang}
            />
          </div>
          
          <div className="flex items-center gap-2 text-blue-900 kids-font text-sm bg-blue-50/50 px-5 py-1.5 rounded-full border-2 border-blue-100 shrink-0">
             <Lightbulb className="text-yellow-500" size={16} />
             <span className="font-bold">{isMakeTenComplete ? t.hint1 : t.hint2(state.num1)}</span>
          </div>
        </div>

        {/* Dynamic Explanation Area */}
        {explanation && (
          <div className="flex-none bg-indigo-900 text-white rounded-2xl p-2.5 mx-auto w-full max-w-7xl shadow-lg flex items-center justify-between animate-in fade-in zoom-in duration-300 relative overflow-hidden z-20">
            <div className="absolute top-0 left-0 w-1 h-full bg-yellow-400"></div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar py-1 px-2">
              {explanation.steps.map((step, idx) => (
                <div key={idx} className="flex gap-2 items-start min-w-[200px]">
                  <span className="w-4 h-4 rounded bg-indigo-500 flex items-center justify-center text-[9px] font-bold shrink-0">{idx + 1}</span>
                  <p className="text-[11px] leading-tight text-slate-100 line-clamp-2">{step}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setExplanation(null)} className="ml-2 p-1 hover:bg-white/10 rounded-full shrink-0"><X size={16}/></button>
          </div>
        )}

        {/* Bottom: Branch Diagram - Maximized Height */}
        <div className="flex-1 min-h-0">
           <BranchDiagram 
              num1={state.num1} 
              num2={state.num2} 
              borrowed={state.borrowed} 
              onBorrowedChange={(val) => setState(prev => ({ ...prev, borrowed: val }))}
              lang={lang}
           />
        </div>

      </div>

      {/* Configuration Modal */}
      {showConfig && (
        <div className="fixed inset-0 z-[150] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] p-8 w-full max-w-4xl shadow-2xl relative border-b-[6px] border-indigo-100">
            <h2 className="text-3xl md:text-4xl font-black text-center mb-8 kids-font text-slate-800">{t.configTitle}</h2>
            
            <div className="flex items-center justify-center gap-4 md:gap-10 mb-10">
              <div className="flex items-center justify-between gap-4 bg-slate-100 px-6 py-5 rounded-[30px] border-4 border-white shadow-sm min-w-[280px]">
                <button 
                  onClick={() => updateAddend('num1', state.num1 - 1)}
                  className="p-3 bg-white hover:bg-slate-200 rounded-full text-slate-400 hover:text-indigo-600 transition-colors shadow-sm"
                >
                  <ChevronLeft size={32} />
                </button>
                <span className="text-6xl font-black text-indigo-600">{state.num1}</span>
                <button 
                  onClick={() => updateAddend('num1', state.num1 + 1)}
                  className="p-3 bg-white hover:bg-slate-200 rounded-full text-slate-400 hover:text-indigo-600 transition-colors shadow-sm"
                >
                  <ChevronRight size={32} />
                </button>
              </div>

              <div className="text-4xl font-light text-slate-300">+</div>

              <div className="flex items-center justify-between gap-4 bg-slate-100 px-6 py-5 rounded-[30px] border-4 border-white shadow-sm min-w-[280px]">
                <button 
                  onClick={() => updateAddend('num2', state.num2 - 1)}
                  className="p-3 bg-white hover:bg-slate-200 rounded-full text-slate-400 hover:text-orange-600 transition-colors shadow-sm"
                >
                  <ChevronLeft size={32} />
                </button>
                <span className="text-6xl font-black text-orange-600">{state.num2}</span>
                <button 
                  onClick={() => updateAddend('num2', state.num2 + 1)}
                  className="p-3 bg-white hover:bg-slate-200 rounded-full text-slate-400 hover:text-orange-600 transition-colors shadow-sm"
                >
                  <ChevronRight size={32} />
                </button>
              </div>
            </div>

            <button 
              onClick={() => setShowConfig(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-[20px] text-2xl font-black shadow-lg transition-all active:scale-95"
            >
              {t.confirm}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
