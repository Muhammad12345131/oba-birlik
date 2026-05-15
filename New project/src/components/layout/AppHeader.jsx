import { Bell, ChevronRight, ClipboardList, MapPin, Trophy } from "lucide-react";

export const AppHeader = ({
  currentStore,
  lastWin,
  notificationCount,
  points,
  shoppingListCount,
  subscribedStores,
  onOpenNotifications,
  onOpenPoints,
  onOpenShoppingList,
  onSelectStore,
  onNavigateStores
}) => (
  <header className="bg-[#247f39] text-white p-4 pb-6 rounded-b-3xl shadow-lg relative z-10">
    <div className="flex justify-between items-center mb-4">
      <div className="font-bold text-2xl tracking-tighter">OBA <span className="text-[#f1c40f]">BİRLİK</span></div>
      <div className="flex items-center gap-3">
        <button onClick={onOpenShoppingList} className="relative bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors" aria-label="Shopping list">
          <ClipboardList className="w-6 h-6" />
          {shoppingListCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#f1c40f] text-[#343a40] text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
              {shoppingListCount}
            </span>
          )}
        </button>
        <button onClick={onOpenNotifications} className="relative" aria-label="Notifications">
          <Bell className="w-6 h-6" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-xs w-4 h-4 flex items-center justify-center rounded-full">
              {notificationCount}
            </span>
          )}
        </button>
      </div>
    </div>
    <div className="flex justify-between items-end">
      <button onClick={onNavigateStores} className="text-left">
        <p className="text-xs opacity-80 mb-1">Cari Mağaza:</p>
        <div className="flex items-center gap-1 font-medium text-sm bg-white/10 px-3 py-1 rounded-full hover:bg-white/20 transition-colors">
          <MapPin className="w-3 h-3" /> {currentStore ? currentStore.name.replace("Filial ", "") : "Seç"} <ChevronRight className="w-3 h-3 opacity-70" />
        </div>
      </button>
      <div className="relative">
        <button
          onClick={onOpenPoints}
          className={`bg-[#f1c40f] text-[#343a40] px-3 py-1 rounded-lg font-bold text-sm flex items-center gap-1 transition-transform active:scale-95 ${lastWin ? "scale-110" : ""}`}
        >
          <Trophy className="w-3 h-3" /> {points} xal
        </button>
        {lastWin && (
          <span className="absolute -top-8 right-0 bg-white text-[#247f39] px-2 py-1 rounded shadow-md text-xs font-bold animate-bounce whitespace-nowrap">
            {lastWin}
          </span>
        )}
      </div>
    </div>
    {subscribedStores.length > 1 && (
      <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide pb-1">
        {subscribedStores.map((store) => (
          <button
            key={store.id}
            onClick={() => onSelectStore(store)}
            className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap ${currentStore?.code === store.code ? "bg-white text-[#247f39] font-bold" : "bg-white/20 text-white"}`}
          >
            {store.name}
          </button>
        ))}
      </div>
    )}
  </header>
);
