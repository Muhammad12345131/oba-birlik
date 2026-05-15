import { Copy, Database, LogOut, QrCode, Trophy, User } from "lucide-react";
import { calculateLevel, getNextLevel } from "../../lib/levels";
import { clampPercent } from "../../lib/math";
import { ProgressBar } from "../../components/shared/ProgressBar";

export const ProfileScreen = ({ userData, seedDatabase, handleLogout, handleCopyCode, setShowPointsModal }) => {
  const currentPoints = userData?.points || 0;
  const currentLevelInfo = calculateLevel(currentPoints);
  const nextLevel = getNextLevel(currentPoints);
  let progressPercent = 100;
  if (nextLevel) {
    const prevLevelMin = currentLevelInfo.min;
    const nextLevelMin = nextLevel.min;
    progressPercent = clampPercent(currentPoints - prevLevelMin, nextLevelMin - prevLevelMin);
  }
  const qrCodeUrl = userData?.qrUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(userData.qrUrl)}`
    : null;

  return (
    <div className="p-4 pb-24 animate-fadeIn">
      <div className="flex flex-col items-center mb-6 mt-4">
        <div className="w-24 h-24 bg-gray-200 rounded-full mb-3 flex items-center justify-center border-4 border-[#247f39] relative">
          <User className="w-10 h-10 text-gray-400" />
          <div className="absolute -bottom-2 bg-white px-2 py-1 rounded-full text-xl shadow-sm border border-gray-100">{currentLevelInfo.icon}</div>
        </div>
        <h2 className="font-bold text-xl">{userData?.displayName}</h2>
        <div className="flex items-center gap-2 text-[#9386e6] font-medium text-sm mt-1 bg-purple-50 px-3 py-1 rounded-full">
          <Trophy className="w-4 h-4" /> {currentLevelInfo.name}
        </div>
      </div>
      {nextLevel && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-gray-500 font-medium">Cari: {currentPoints} xal</span>
            <span className="text-[#247f39] font-bold">Növbəti: {nextLevel.name} ({nextLevel.min} xal)</span>
          </div>
          <ProgressBar value={progressPercent} className="h-3 bg-gray-100" barClassName="bg-gradient-to-r from-[#9386e6] to-[#7a6ac4]" />
          <p className="text-xs text-center mt-2 text-gray-400">Növbəti səviyyəyə {nextLevel.min - currentPoints} xal qaldı</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#f1c40f]/20 p-4 rounded-xl border border-[#f1c40f]">
          <p className="text-xs text-gray-600 mb-1">Ümumi Qənaət</p>
          <p className="text-2xl font-bold text-[#343a40]">0.00₼</p>
        </div>
        <button onClick={() => setShowPointsModal(true)} className="bg-[#247f39]/10 p-4 rounded-xl border border-[#247f39]/20 cursor-pointer active:scale-95 transition-transform text-left">
          <p className="text-xs text-gray-600 mb-1">Bonus Xallar</p>
          <p className="text-2xl font-bold text-[#247f39]">{currentPoints}</p>
        </button>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center mb-6">
        <p className="text-xs text-gray-500 mb-2">Müştəri Kodu</p>
        <div className="bg-white p-2 rounded-lg border-2 border-dashed border-gray-200">
          {qrCodeUrl ? <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" /> : <QrCode className="w-32 h-32 text-gray-300" />}
        </div>
        <p className="text-xs text-gray-400 mt-2 break-all text-center px-4">{userData?.qrUrl || "..."}</p>
      </div>
      <div className="bg-gradient-to-r from-[#343a40] to-gray-700 text-white p-5 rounded-2xl relative overflow-hidden mb-6">
        <div className="relative z-10">
          <h3 className="font-bold mb-2">Dostunu Gətir</h3>
          <p className="text-sm text-gray-300 mb-4">Dostun ilk sifarişini edəndə hər ikiniz 100 xal qazanın!</p>
          <div className="flex gap-2 mb-3">
            <div className="bg-black/30 px-3 py-2 rounded-lg font-mono text-sm flex-1 text-center border border-white/10">{userData?.referralCode}</div>
            <button onClick={handleCopyCode} className="bg-[#f1c40f] text-black px-4 rounded-lg font-bold hover:bg-yellow-400 active:scale-95 transition-all" aria-label="Copy referral code">
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      <div className="bg-red-50 border-2 border-dashed border-red-200 p-4 rounded-xl text-center mb-4">
        <h3 className="font-bold text-red-800 mb-1 flex items-center justify-center gap-2"><Database className="w-4 h-4" /> Admin Paneli</h3>
        <button onClick={() => seedDatabase(false)} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-red-600">Admin: Bazanı Doldur (Sıfırla)</button>
      </div>
      <button onClick={handleLogout} className="w-full bg-gray-200 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2">
        <LogOut className="w-4 h-4" /> Çıxış
      </button>
    </div>
  );
};
