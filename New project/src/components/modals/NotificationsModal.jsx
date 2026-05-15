import { Bell, X } from "lucide-react";

export const NotificationsModal = ({ filteredFlashSales, setActiveTab, setShowNotifications, currentStore }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-start sm:justify-end sm:p-4 justify-center animate-fadeIn" onClick={() => setShowNotifications(false)}>
    <div className="bg-white w-full sm:w-80 sm:rounded-2xl rounded-t-3xl shadow-2xl flex flex-col sm:mt-16 overflow-hidden" onClick={e => e.stopPropagation()}>
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <h2 className="font-bold text-sm flex items-center gap-2"><Bell className="w-4 h-4 text-[#f1c40f]" /> Bildirişlər</h2>
        <button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-gray-100 rounded-full" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-2 max-h-[60vh] overflow-y-auto">
        {filteredFlashSales.length === 0 && <p className="text-xs text-center text-gray-400 p-4">Bu filialda yeni bildiriş yoxdur.</p>}
        {filteredFlashSales.map(item => (
          <button
            key={item.id}
            className="w-full text-left p-3 border-b border-gray-50 hover:bg-gray-50"
            onClick={() => { setActiveTab('flash-deals'); setShowNotifications(false); }}
          >
            <div className="flex justify-between items-start mb-1">
              <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold">Flash Endirim</span>
              <span className="text-[10px] text-gray-400">{currentStore?.name ? currentStore.name.replace('Filial ', '') : item.storeCode}</span>
            </div>
            <p className="text-sm font-medium text-gray-800 mt-1">{item.name} endirimdə!</p>
            <p className="text-xs text-gray-500 mt-1">{item.timeLeft} qalıb • {item.price}₼</p>
          </button>
        ))}
      </div>
    </div>
  </div>
);
