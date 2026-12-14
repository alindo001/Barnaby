import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { InputState, TouchButtonSize } from '../types/game';

interface TouchControlsProps {
  hasJetpack?: boolean;
  dpadSize?: TouchButtonSize;
  touchOpacity?: number;
  onInput: (action: keyof InputState, value: boolean) => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  hasJetpack,
  dpadSize = 'normal',
  touchOpacity = 0.75,
  onInput
}) => {
  // Size styling maps with responsive scaling for mobile screens
  const sizeMap = {
    normal: {
      btnClass: 'w-13 h-13 min-[380px]:w-14 min-[380px]:h-14 sm:w-16 sm:h-16',
      iconSize: 26,
      gapClass: 'gap-2 min-[380px]:gap-3',
      jumpClass: 'w-15 h-15 min-[380px]:w-16 min-[380px]:h-16 sm:w-20 sm:h-20',
      jumpIconSize: 26
    },
    large: {
      btnClass: 'w-16 h-16 min-[380px]:w-20 min-[380px]:h-20 sm:w-22 sm:h-22',
      iconSize: 34,
      gapClass: 'gap-2.5 min-[380px]:gap-4',
      jumpClass: 'w-16 h-16 min-[380px]:w-20 min-[380px]:h-20 sm:w-24 sm:h-24',
      jumpIconSize: 32
    },
    xl: {
      btnClass: 'w-20 h-20 min-[380px]:w-24 min-[380px]:h-24 sm:w-28 sm:h-28',
      iconSize: 42,
      gapClass: 'gap-3 min-[380px]:gap-5',
      jumpClass: 'w-20 h-20 min-[380px]:w-24 min-[380px]:h-24 sm:w-28 sm:h-28',
      jumpIconSize: 40
    }
  };

  const currentSize = sizeMap[dpadSize] || sizeMap.normal;

  return (
    <div
      id="touch-controls-overlay"
      style={{
        // Sit cleanly above the full-width bottom fuel meter
        paddingBottom: hasJetpack
          ? 'calc(2.15rem + env(safe-area-inset-bottom, 0px))'
          : 'max(0.75rem, env(safe-area-inset-bottom, 0.75rem))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0.75rem))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0.75rem))'
      }}
      className="absolute bottom-0 left-0 right-0 w-full flex justify-between items-end pointer-events-none select-none z-20"
    >
      {/* Left/Right Directional Pad */}
      <div className={`flex items-center ${currentSize.gapClass} pointer-events-auto shrink-0`}>
        <button
          id="btn-touch-left"
          onTouchStart={(e) => { e.preventDefault(); onInput('left', true); }}
          onTouchEnd={(e) => { e.preventDefault(); onInput('left', false); }}
          onMouseDown={() => onInput('left', true)}
          onMouseUp={() => onInput('left', false)}
          onMouseLeave={() => onInput('left', false)}
          style={{ opacity: touchOpacity }}
          className={`${currentSize.btnClass} bg-slate-900/70 active:bg-slate-700/90 backdrop-blur-md rounded-2xl border border-slate-600/60 flex items-center justify-center text-white shadow-2xl active:scale-95 transition-all touch-manipulation`}
          title="Move Left"
          aria-label="Move Left"
        >
          <ArrowLeft size={currentSize.iconSize} />
        </button>

        <button
          id="btn-touch-right"
          onTouchStart={(e) => { e.preventDefault(); onInput('right', true); }}
          onTouchEnd={(e) => { e.preventDefault(); onInput('right', false); }}
          onMouseDown={() => onInput('right', true)}
          onMouseUp={() => onInput('right', false)}
          onMouseLeave={() => onInput('right', false)}
          style={{ opacity: touchOpacity }}
          className={`${currentSize.btnClass} bg-slate-900/70 active:bg-slate-700/90 backdrop-blur-md rounded-2xl border border-slate-600/60 flex items-center justify-center text-white shadow-2xl active:scale-95 transition-all touch-manipulation`}
          title="Move Right"
          aria-label="Move Right"
        >
          <ArrowRight size={currentSize.iconSize} />
        </button>
      </div>

      {/* Right Control: Jump / Fly Button */}
      <div className="flex items-end pointer-events-auto shrink-0">
        <button
          id="btn-touch-jump"
          onTouchStart={(e) => { e.preventDefault(); onInput('jumpPressed', true); }}
          onTouchEnd={(e) => { e.preventDefault(); onInput('jumpReleased', true); }}
          onMouseDown={() => onInput('jumpPressed', true)}
          onMouseUp={() => onInput('jumpReleased', true)}
          onMouseLeave={() => onInput('jumpReleased', true)}
          style={{ opacity: touchOpacity }}
          className={`${currentSize.jumpClass} ${
            hasJetpack
              ? 'bg-gradient-to-tr from-cyan-600 to-blue-500 border-cyan-300/60 shadow-cyan-500/20'
              : 'bg-blue-600/85 border-blue-400/60'
          } active:scale-95 backdrop-blur-md rounded-2xl border flex flex-col items-center justify-center text-white shadow-2xl transition-all touch-manipulation`}
          title="Jump / Fly"
          aria-label="Jump or Fly"
        >
          <ArrowUp size={currentSize.jumpIconSize} />
          <span className="text-[8px] min-[380px]:text-[9px] font-bold tracking-wider uppercase opacity-90">
            {hasJetpack ? 'FLY' : 'JUMP'}
          </span>
        </button>
      </div>
    </div>
  );
};
