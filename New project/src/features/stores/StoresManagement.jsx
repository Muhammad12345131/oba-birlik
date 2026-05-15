import { Map, MapPin, Plus, Store, Trash2 } from "lucide-react";

export const StoresManagement = ({ subscribedStores, handleAddStore, handleRemoveStore, newStoreCode, setNewStoreCode }) => (
  <div className="p-4 pb-24 animate-fadeIn">
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2">
          <Store className="w-5 h-5 text-[#247f39]" /> Mağazalarım
        </h2>
        <a href="https://oba.az/branches/" target="_blank" rel="noreferrer noopener" className="text-xs bg-[#247f39] text-white px-3 py-1.5 rounded-full flex items-center gap-1">
          <Map className="w-3 h-3" /> Xəritə
        </a>
      </div>
      <div className="space-y-3 mb-4">
        {subscribedStores.length === 0 && <p className="text-sm text-gray-400">Hələ heç bir mağazaya abunə deyilsiniz.</p>}
        {subscribedStores.map(store => (
          <div key={store.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border">
            <div className="flex items-center gap-3">
              <div className="bg-[#247f39]/10 p-2 rounded-full text-[#247f39]"><MapPin className="w-5 h-5" /></div>
              <div>
                <p className="font-bold text-sm">{store.name}</p>
                <p className="text-[10px] text-gray-500">Kod: {store.code}</p>
              </div>
            </div>
            <button onClick={() => handleRemoveStore(store.id)} className="text-red-500" aria-label="Remove store">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      {subscribedStores.length < 3 ? (
        <div className="flex gap-2 mt-2">
          <input
            type="text"
            placeholder="Kod (Məs: YAS01)"
            value={newStoreCode}
            onChange={(e) => setNewStoreCode(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAddStore(); }}
            className="flex-1 bg-gray-50 border rounded-xl px-4 py-2 text-sm uppercase"
          />
          <button onClick={handleAddStore} className="bg-[#247f39] text-white p-3 rounded-xl" aria-label="Add store">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="text-xs text-red-500 bg-red-50 p-2 rounded text-center">Maksimum 3 mağaza limiti dolub.</div>
      )}
    </div>
  </div>
);
