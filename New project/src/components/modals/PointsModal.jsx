import { X } from "lucide-react";
import { LEVELS, calculateLevel, getNextLevel } from "../../lib/levels";
import { clampPercent } from "../../lib/math";
import { ProgressBar } from "../shared/ProgressBar";

export const PointsModal = ({ userPoints, setShowPointsModal }) => {
  const currentLevelInfo = calculateLevel(userPoints);
  const nextLevel = getNextLevel(userPoints);

  let progressPercent = 100;
  let target = userPoints;

  if (nextLevel) {
    const prevLevelMin = currentLevelInfo.min;
    const nextLevelMin = nextLevel.min;
    target = nextLevel.min;
    progressPercent = clampPercent(userPoints - prevLevelMin, nextLevelMin - prevLevelMin);
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn" onClick={() => setShowPointsModal(false)}>
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
        <div className="absolute top-0 left-0 w-full h-24 bg-[#f1c40f]" />
        <button onClick={() => setShowPointsModal(false)} className="absolute top-4 right-4 bg-black/10 p-2 rounded-full text-white hover:bg-black/20 z-[201]" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
        <div className="relative pt-8 px-6 pb-6 text-center overflow-y-auto">
          <div className="bg-white rounded-full w-20 h-20 mx-auto flex items-center justify-center shadow-lg border-4 border-white mb-3 text-3xl">{currentLevelInfo.icon}</div>
          <h2 className="font-bold text-2xl text-[#343a40] mb-1">{userPoints} Xal</h2>
          <p className="text-sm text-gray-500 font-medium mb-4">{currentLevelInfo.name}</p>
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6 text-left">
            <div className="flex justify-between items-end mb-2">
              <span className="font-bold text-sm text-[#247f39]">{nextLevel ? `Növbəti: ${nextLevel.name}` : "Maksimum Səviyyə"}</span>
              <span className="text-xs text-gray-400">{Math.round(progressPercent)}%</span>
            </div>
            <ProgressBar value={progressPercent} className="h-3 mb-2" barClassName="bg-gradient-to-r from-[#f1c40f] to-[#f39c12]" />
            {nextLevel && (
              <p className="text-xs text-gray-500">
                Daha <span className="font-bold text-[#343a40]">{target - userPoints}</span> xal toplayın.
              </p>
            )}
          </div>

          <div className="mt-4 w-full text-left">
            <h4 className="font-bold text-gray-700 mb-2 text-sm">Səviyyələr</h4>
            <div className="space-y-2">
              {LEVELS.map((lvl) => (
                <div key={lvl.name} className={`flex justify-between items-center text-xs p-2 rounded ${currentLevelInfo.name === lvl.name ? 'bg-[#247f39]/10 border border-[#247f39] font-bold text-[#247f39]' : 'bg-gray-50 text-gray-500'}`}>
                  <span className="flex items-center gap-2 text-base">{lvl.icon} <span className="text-xs">{lvl.name}</span></span>
                  <span>{lvl.min} xal</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
