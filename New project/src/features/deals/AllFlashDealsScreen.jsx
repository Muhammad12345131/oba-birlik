import { ChevronRight, ClipboardList } from "lucide-react";

export const AllFlashDealsScreen = ({ setActiveTab, filteredFlashSales, addToShoppingList, currentStore }) => (
  <div className="p-4 pb-24 animate-fadeIn">
    <div className="flex items-center gap-2 mb-4">
      <button onClick={() => setActiveTab('home')} className="bg-gray-100 p-2 rounded-full" aria-label="Back">
        <ChevronRight className="w-5 h-5 rotate-180" />
      </button>
      <h2 className="font-bold text-xl text-gray-800">Flash Endirimlər</h2>
    </div>

    {!currentStore ? (
      <div className="text-center py-10 text-gray-500">Mağaza seçilməyib.</div>
    ) : filteredFlashSales.length === 0 ? (
      <div className="text-center py-10 text-gray-400">Bu filialda endirim yoxdur.</div>
    ) : (
      <div className="grid grid-cols-2 gap-4">
        {filteredFlashSales.map(item => {
          const discountPct = item.oldPrice
            ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
            : 0;
          return (
            <div key={item.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded-bl-lg font-bold">-{discountPct}%</div>
              <div className="text-5xl mb-3 text-center py-2">{item.image}</div>
              <h3 className="font-bold text-sm text-gray-800 truncate">{item.name}</h3>
              <div className="flex items-center gap-2 mt-auto pt-2">
                <span className="font-bold text-lg text-[#247f39]">{item.price}₼</span>
                <span className="text-xs text-gray-400 line-through">{item.oldPrice}₼</span>
              </div>
              <button onClick={() => addToShoppingList(item)} className="w-full mt-3 bg-[#343a40] text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 active:bg-black active:scale-95 transition-all">
                <ClipboardList className="w-3 h-3" /> Qeyd al
              </button>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
