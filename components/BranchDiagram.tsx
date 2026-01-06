
import React, { useState, useEffect } from 'react';
import { ArrowRightCircle } from 'lucide-react';
import { Language } from '../types';

interface BranchDiagramProps {
  num1: number;
  num2: number;
  borrowed: number;
  onBorrowedChange: (val: number) => void;
  lang: Language;
}

const BranchDiagram: React.FC<BranchDiagramProps> = ({ num1, num2, borrowed, onBorrowedChange, lang }) => {
  const [activeField, setActiveField] = useState<'part1' | 'part2' | 'resultField' | null>(null);
  const [localPart2, setLocalPart2] = useState<string>("");
  const [localResult, setLocalResult] = useState<string>("");

  const part1 = borrowed;
  const part2Num = parseInt(localPart2) || 0;
  const resultNum = parseInt(localResult) || 0;
  
  const isMakeTenSuccessful = (num1 + part1) === 10;
  const isDecompositionCorrect = (part1 + part2Num) === num2;
  const isFinalResultCorrect = resultNum === (num1 + num2);

  const hasPart2Input = localPart2 !== "";
  const hasResultInput = localResult !== "";
  const correctSum = num1 + num2;

  useEffect(() => {
    setLocalPart2("");
    setLocalResult("");
    setActiveField(null);
  }, [num1, num2]);

  const handleKeypadInput = (digit: number) => {
    if (activeField === 'part1') {
      onBorrowedChange(Math.min(digit, num2));
    } else if (activeField === 'part2') {
      setLocalPart2(digit.toString());
    } else if (activeField === 'resultField') {
      setLocalResult(prev => {
        const next = prev + digit.toString();
        if (next.length > 2) return digit.toString();
        return next;
      });
    }
  };

  const handleClear = () => {
    if (activeField === 'part1') onBorrowedChange(0);
    else if (activeField === 'part2') setLocalPart2("");
    else if (activeField === 'resultField') setLocalResult("");
  };

  // ==========================================
  // 核心结算：逻辑坐标系统 (Settlement System)
  // ==========================================
  
  // X 轴基准
  const X_NUM1 = 60;
  const X_PLUS = 130;
  const X_NUM2 = 200;
  const X_EQUAL = 270;
  const X_RESULT = 340;
  const X_PART1 = 165;
  const X_PART2 = 235;

  // Y 轴基准
  const Y_ROW1 = 60;           // 数字中心行
  const Y_ANCHOR_T = 100;      // 算式下方的起始点 (线条从此向下)
  
  const BOX_SIZE = 64;         // 输入框标准尺寸 (w-16 = 64px)
  const Y_ROW2 = 205;          // 分解框中心行
  const Y_BOX_TOP = Y_ROW2 - (BOX_SIZE / 2);    // 173 (顶边缘)
  const Y_BOX_BOTTOM = Y_ROW2 + (BOX_SIZE / 2); // 237 (底边缘)
  
  const Y_BRIDGE = 285;        // 凑十线底部横线高度

  // 计算路径
  const lPath = `M ${X_NUM1},${Y_ANCHOR_T} L ${X_NUM1},${Y_BRIDGE} L ${X_PART1},${Y_BRIDGE} L ${X_PART1},${Y_BOX_BOTTOM + 2}`;
  const badgeX = (X_NUM1 + X_PART1) / 2;

  const getGuidance = () => {
    if (lang === 'zh') {
      if (part1 === 0) return { text: `想：${num1} + ? = 10`, subText: "点击左侧虚框给第一个数凑 10", color: "text-blue-600" };
      if (!isMakeTenSuccessful) return { text: `${num1} + ${part1} ≠ 10`, subText: "再试一个数字？", color: "text-red-500" };
      if (!hasPart2Input) return { text: `凑成 10 啦！${num2} 还可以分成 ${part1} 和几？`, subText: "填入右边的余数", color: "text-orange-600" };
      if (!isDecompositionCorrect) return { text: `分法不对哦：${part1} + ${part2Num} ≠ ${num2}`, subText: "检查分解的两个数", color: "text-red-500" };
      if (!hasResultInput) return { text: `最后一步：10 + ${part2Num} = ?`, subText: "填入最终答案", color: "text-indigo-600" };
      if (!isFinalResultCorrect) return { text: `算错了：10 + ${part2Num} 等于几？`, subText: "再认真算算", color: "text-red-500" };
      return { text: `太棒了！计算正确`, subText: `${num1} + ${num2} = ${correctSum}`, color: "text-green-600" };
    } else {
      if (part1 === 0) return { text: `Think: ${num1} + ? = 10`, subText: "Help the first number reach 10", color: "text-blue-600" };
      if (!isMakeTenSuccessful) return { text: `${num1} + ${part1} ≠ 10`, subText: "Try another number", color: "text-red-500" };
      if (!hasPart2Input) return { text: `Made 10! Now split ${num2} into ${part1} and ?`, subText: "Fill in the rest", color: "text-orange-600" };
      if (!isDecompositionCorrect) return { text: `Wrong split: ${part1} + ${part2Num} ≠ ${num2}`, subText: "Check the decomposition", color: "text-red-500" };
      if (!hasResultInput) return { text: `Final Step: 10 + ${part2Num} = ?`, subText: "Enter the result", color: "text-indigo-600" };
      if (!isFinalResultCorrect) return { text: `Oops: 10 + ${part2Num} = ?`, subText: "Think one more time", color: "text-red-500" };
      return { text: `Awesome! Well Done`, subText: `${num1} + ${num2} = ${correctSum}`, color: "text-green-600" };
    }
  };

  const guidance = getGuidance();
  const keypadLabel = lang === 'zh' ? 
    (activeField === 'part1' ? '凑十数' : activeField === 'part2' ? '余数位' : '结果位') :
    (activeField === 'part1' ? 'To Ten' : activeField === 'part2' ? 'Rest' : 'Sum');

  return (
    <div className="flex flex-col md:flex-row items-center justify-center p-4 md:p-8 bg-white rounded-[40px] shadow-lg border-2 border-slate-50 w-full h-full min-h-[400px] gap-8">
      
      {/* 枝形图展示区域 - 稳定容器 */}
      <div className="relative w-[400px] h-[320px] shrink-0 bg-slate-50/30 rounded-3xl overflow-hidden border border-slate-100/50 shadow-inner">
        
        {/* Row 1: 算式数字 */}
        <div className="absolute font-black text-slate-800 text-[64px] leading-none select-none transition-all duration-500" style={{ left: X_NUM1, top: Y_ROW1, transform: 'translate(-50%, -50%)' }}>{num1}</div>
        <div className="absolute font-light text-slate-300 text-3xl select-none" style={{ left: X_PLUS, top: Y_ROW1, transform: 'translate(-50%, -50%)' }}>+</div>
        <div className="absolute font-black text-slate-800 text-[64px] leading-none select-none transition-all duration-500" style={{ left: X_NUM2, top: Y_ROW1, transform: 'translate(-50%, -50%)' }}>{num2}</div>
        <div className="absolute font-light text-slate-300 text-3xl select-none" style={{ left: X_EQUAL, top: Y_ROW1, transform: 'translate(-50%, -50%)' }}>=</div>
        
        {/* 最终结果框 */}
        <div 
          onClick={() => setActiveField('resultField')}
          className={`absolute w-20 h-20 border-[3px] rounded-2xl flex items-center justify-center cursor-pointer transition-all duration-300 ${activeField === 'resultField' ? 'border-indigo-500 bg-white ring-4 ring-indigo-100 z-10' : isFinalResultCorrect ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-white'}`}
          style={{ left: X_RESULT, top: Y_ROW1, transform: 'translate(-50%, -50%)' }}
        >
          {hasResultInput ? <span className={`text-4xl font-black ${isFinalResultCorrect ? 'text-green-600' : 'text-slate-700'}`}>{localResult}</span> : <span className="text-slate-200 text-3xl font-bold">?</span>}
        </div>

        {/* Row 2: 分解框 Part 1 */}
        <div 
          onClick={() => setActiveField('part1')}
          className={`absolute w-16 h-16 border-[3px] rounded-xl flex items-center justify-center cursor-pointer transition-all z-10 ${activeField === 'part1' ? 'border-blue-500 bg-white ring-4 ring-blue-100' : isMakeTenSuccessful ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-white'}`}
          style={{ left: X_PART1, top: Y_ROW2, transform: 'translate(-50%, -50%)' }}
        >
          <span className={`text-3xl font-bold ${part1 ? (isMakeTenSuccessful ? 'text-green-600' : 'text-blue-600') : 'text-slate-200'}`}>{part1 || '?'}</span>
        </div>

        {/* Row 2: 分解框 Part 2 */}
        <div 
          onClick={() => setActiveField('part2')}
          className={`absolute w-16 h-16 border-[3px] rounded-xl flex items-center justify-center cursor-pointer transition-all z-10 ${activeField === 'part2' ? 'border-orange-500 bg-white ring-4 ring-orange-100' : isDecompositionCorrect ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-white'}`}
          style={{ left: X_PART2, top: Y_ROW2, transform: 'translate(-50%, -50%)' }}
        >
          <span className={`text-3xl font-bold ${hasPart2Input ? (isDecompositionCorrect ? 'text-green-600' : 'text-orange-600') : 'text-slate-200'}`}>{hasPart2Input ? localPart2 : '?'}</span>
        </div>

        {/* SVG 线条：结算同步 */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 320">
          {/* V 型分解线 (起点在 num2 底部，终点在输入框顶边中心) */}
          <line 
            x1={X_NUM2} y1={Y_ANCHOR_T} 
            x2={X_PART1} y2={Y_BOX_TOP - 4} 
            stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" 
          />
          <line 
            x1={X_NUM2} y1={Y_ANCHOR_T} 
            x2={X_PART2} y2={Y_BOX_TOP - 4} 
            stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" 
          />
          
          {/* L 型凑十线 (起点在 num1 底部，终点在输入框1底边中心) */}
          <path 
            d={lPath} 
            fill="none" 
            stroke={isMakeTenSuccessful ? "#22c55e" : "#cbd5e1"} 
            strokeWidth="3" 
            strokeLinecap="round" 
            className="transition-colors duration-500" 
          />
          
          {/* "10" 徽章：结算在 L 线桥接段几何中心 */}
          {isMakeTenSuccessful && (
            <g className="animate-in fade-in zoom-in duration-500">
               <rect x={badgeX - 18} y={Y_BRIDGE - 32} width="36" height="22" rx="6" fill="#22c55e" />
               <text x={badgeX} y={Y_BRIDGE - 16} fill="white" fontSize="14" fontWeight="900" textAnchor="middle" className="kids-font">10</text>
            </g>
          )}
        </svg>
      </div>

      {/* 右侧交互面板 */}
      <div className="flex-1 flex flex-col items-center justify-center h-full min-w-[320px] max-w-[450px]">
        {activeField ? (
          <div className="w-full flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-300">
            <div className="bg-slate-50 p-6 rounded-[32px] border-2 border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-black uppercase text-slate-400 tracking-widest">{keypadLabel}</span>
                <span className={`text-xl font-bold kids-font ${guidance.color}`}>{guidance.text}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button 
                    key={num} 
                    onClick={() => handleKeypadInput(num)} 
                    className="h-12 bg-white text-xl font-bold rounded-2xl border-2 border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 shadow-sm"
                  >
                    {num}
                  </button>
                ))}
                <button onClick={handleClear} className="h-12 bg-slate-200 text-xs font-bold rounded-2xl hover:bg-slate-300 transition-colors uppercase tracking-tighter">{lang === 'zh' ? '清除' : 'CLR'}</button>
                <button onClick={() => handleKeypadInput(0)} className="h-12 bg-white text-xl font-bold rounded-2xl border-2 border-slate-100 hover:border-indigo-400 active:scale-95">0</button>
                <button onClick={() => setActiveField(null)} className="h-12 bg-indigo-500 text-white text-xs font-bold rounded-2xl hover:bg-indigo-600 transition-all active:scale-95 shadow-md shadow-indigo-200 uppercase tracking-tighter">{lang === 'zh' ? '确定' : 'OK'}</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 text-center animate-in fade-in duration-700">
            <div className="space-y-2">
              <div className={`text-4xl font-black kids-font leading-tight ${guidance.color}`}>{guidance.text}</div>
              <div className="text-lg text-slate-400 font-medium kids-font">{guidance.subText}</div>
            </div>
            
            <button 
              onClick={() => { 
                if (!isMakeTenSuccessful) setActiveField('part1'); 
                else if (!isDecompositionCorrect) setActiveField('part2'); 
                else setActiveField('resultField'); 
              }} 
              className="px-10 py-5 bg-indigo-50 text-indigo-600 rounded-full border-2 border-indigo-100 flex items-center gap-4 hover:bg-indigo-100 transition-all group active:scale-95 shadow-sm"
            >
               <ArrowRightCircle className="group-hover:translate-x-1 transition-transform" size={28} />
               <span className="font-black kids-font text-2xl">{lang === 'zh' ? '开始填空' : 'Start Filling'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BranchDiagram;
