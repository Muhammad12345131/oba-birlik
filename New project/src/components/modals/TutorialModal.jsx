import { Bell, QrCode, X } from "lucide-react";

export const TutorialModal = ({ setShowTutorial }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn" onClick={() => setShowTutorial(false)}>
    <div className="bg-white rounded-3xl w-full max-w-lg p-6 relative" onClick={e => e.stopPropagation()}>
      <button onClick={() => setShowTutorial(false)} className="absolute top-4 right-4 bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition-colors" aria-label="Close">
        <X className="w-5 h-5 text-gray-600" />
      </button>
      <h2 className="text-2xl font-bold text-[#247f39] text-center mb-4">Xoş Gəldiniz!</h2>
      <div className="space-y-4">
        <div className="flex gap-3 items-center bg-green-50 p-3 rounded-xl">
          <QrCode className="text-[#247f39]" />
          <div>
            <h4 className="font-bold">1. Qonşu Ol</h4>
            <p className="text-xs text-gray-600">Mağazada QR kodu oxudaraq filialımıza abunə olun.</p>
          </div>
        </div>
        <div className="flex gap-3 items-center bg-yellow-50 p-3 rounded-xl">
          <Bell className="text-[#f1c40f]" />
          <div>
            <h4 className="font-bold">2. Bildiriş Al</h4>
            <p className="text-xs text-gray-600">Yalnız sizin mağazaya aid flash endirimləri ilk siz görün.</p>
          </div>
        </div>
      </div>
      <button onClick={() => setShowTutorial(false)} className="w-full bg-[#247f39] text-white py-3 rounded-xl font-bold mt-6 hover:bg-[#1e6b30] transition-colors">
        Aydındır, Başlayaq!
      </button>
    </div>
  </div>
);
