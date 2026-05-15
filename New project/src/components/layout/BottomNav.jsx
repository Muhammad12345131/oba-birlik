import { Gamepad2, Home, User, Users, Zap } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Ana Səhifə", icon: Home },
  { id: "birlik", label: "Birlik", icon: Users },
  { id: "flash-deals", label: "Endirimlər", icon: Zap },
  { id: "profil", label: "Profil", icon: User }
];

export const BottomNav = ({ activeTab, onNavigate }) => (
  <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-6 flex justify-between items-center z-50 pb-safe max-w-md mx-auto">
    {NAV_ITEMS.slice(0, 2).map(({ id, label, icon: Icon }) => (
      <button key={id} onClick={() => onNavigate(id)} className={`flex flex-col items-center gap-1 ${activeTab === id ? "text-[#247f39]" : "text-gray-400"}`}>
        <div className={`p-1 rounded-full ${activeTab === id ? "bg-[#9386e6]/10 text-[#9386e6]" : ""}`}><Icon className="w-6 h-6" /></div>
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    ))}

    <div className="relative -top-5">
      <button onClick={() => onNavigate("games")} className={`flex flex-col items-center justify-center w-14 h-14 rounded-full shadow-lg border-4 border-gray-50 transition-transform ${activeTab === "games" ? "bg-[#f1c40f] text-[#343a40] scale-110" : "bg-[#247f39] text-white"}`} aria-label="Games">
        <Gamepad2 className="w-6 h-6" />
      </button>
    </div>

    {NAV_ITEMS.slice(2).map(({ id, label, icon: Icon }) => (
      <button key={id} onClick={() => onNavigate(id)} className={`flex flex-col items-center gap-1 ${activeTab === id ? "text-[#247f39]" : "text-gray-400"}`}>
        <div className={`p-1 rounded-full ${activeTab === id ? "bg-[#9386e6]/10 text-[#9386e6]" : ""}`}><Icon className="w-6 h-6" /></div>
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    ))}
  </nav>
);
