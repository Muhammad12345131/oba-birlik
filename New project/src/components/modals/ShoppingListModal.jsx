import { ClipboardList, MapPin, Trash2, X } from "lucide-react";

export const ShoppingListModal = ({ shoppingList, removeFromShoppingList, setShowShoppingList }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center animate-fadeIn" onClick={() => setShowShoppingList(false)}>
    <div className="bg-white w-full sm:max-w-md h-[80vh] sm:h-auto sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-bold flex gap-2"><ClipboardList className="w-5 h-5 text-[#247f39]" /> Siyahım</h2>
        <button onClick={() => setShowShoppingList(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200" aria-label="Close">
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>
      <div className="p-4 flex-1 overflow-y-auto">
        {shoppingList.length === 0
          ? <p className="text-center text-gray-400 py-10">Siyahı boşdur.</p>
          : shoppingList.map(i => (
            <div key={i.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border mb-2">
              <div className="text-2xl">{i.image}</div>
              <div className="flex-1">
                <p className="font-bold text-sm">{i.name}</p>
                <p className="text-xs text-[#247f39] font-bold">{i.price}₼</p>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {i.store ? i.store.replace('Filial ', '') : 'Ümumi'}
                </p>
              </div>
              <button onClick={() => removeFromShoppingList(i.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100" aria-label="Remove">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
      </div>
      <div className="p-4 border-t border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-gray-500">Ümumi təxmini:</span>
          <span className="font-bold text-xl text-[#247f39]">
            {shoppingList.reduce((acc, item) => acc + (Number(item.price) || 0), 0).toFixed(2)}₼
          </span>
        </div>
        <button onClick={() => setShowShoppingList(false)} className="w-full bg-[#343a40] text-white py-3 rounded-xl font-bold">Bağla</button>
      </div>
    </div>
  </div>
);
