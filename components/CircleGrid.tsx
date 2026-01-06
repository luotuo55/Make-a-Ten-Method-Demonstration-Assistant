
import React from 'react';
import { Language } from '../types';

interface CircleGridProps {
  count: number;
  total: number;
  color: string;
  label: string;
  onCircleClick?: (isBorrowedCircle: boolean) => void;
  highlightCount?: number;
  baseCount?: number;
  isLocked?: boolean;
  lang: Language;
}

const CircleGrid: React.FC<CircleGridProps> = ({ 
  count, 
  color, 
  label, 
  onCircleClick, 
  highlightCount = 0,
  baseCount = 0,
  isLocked = false,
  lang
}) => {
  const circles = Array.from({ length: 10 }, (_, i) => i);
  const localizedLabel = lang === 'zh' ? (label === 'Left' ? '左边' : '右边') : label;
  const successMsg = lang === 'zh' ? '✨ 凑成 10!' : '✨ Made 10!';

  return (
    <div className={`flex flex-row items-center gap-4 p-3 md:p-4 bg-white rounded-[24px] shadow-md border-2 ${isLocked && label === 'Left' ? 'border-green-400' : 'border-slate-50'} transition-all`}>
      {/* 侧边标签栏 */}
      <div className="flex flex-col items-center justify-center min-w-[60px] md:min-w-[80px]">
        <span className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-wider">{localizedLabel}</span>
        <span className={`text-2xl md:text-3xl font-black kids-font ${isLocked && label === 'Left' ? 'text-green-600' : 'text-slate-700'}`}>{count}</span>
      </div>

      {/* 点阵区域 */}
      <div className="relative">
        <div className="grid grid-cols-5 gap-1.5 md:gap-2 bg-slate-50 p-2 md:p-3 rounded-[16px] border-2 border-dashed border-slate-200">
          {circles.map((i) => {
            const isActive = i < count;
            const isBorrowed = highlightCount > 0 && i >= baseCount && i < count;
            
            return (
              <div
                key={i}
                onClick={() => {
                  if (isActive && onCircleClick) {
                    onCircleClick(isBorrowed);
                  }
                }}
                className={`w-8 h-8 md:w-11 md:h-11 rounded-full transition-all duration-300 border-[2px] flex items-center justify-center ${
                  isActive 
                    ? `${isBorrowed ? 'bg-orange-500 border-orange-700' : color + ' border-blue-700'} ${onCircleClick ? 'cursor-pointer hover:scale-110 active:scale-90' : 'scale-100'}` 
                    : 'bg-white border-slate-100'
                } ${isBorrowed ? 'animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.4)]' : ''}`}
              >
                {isActive && <div className="w-2.5 h-2.5 rounded-full bg-white opacity-40"></div>}
              </div>
            );
          })}
        </div>
        
        {/* 悬浮成功提示 */}
        {isLocked && label === 'Left' && count === 10 && (
          <div className="absolute -bottom-1 -right-1 bg-green-500 text-white text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full shadow-lg animate-bounce z-10">
            {successMsg}
          </div>
        )}
      </div>
    </div>
  );
};

export default CircleGrid;
