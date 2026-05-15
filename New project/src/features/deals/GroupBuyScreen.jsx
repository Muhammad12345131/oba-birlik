import { Share2, Megaphone } from "lucide-react";
import { clampPercent } from "../../lib/math";
import { ProgressBar } from "../../components/shared/ProgressBar";

export const GroupBuyScreen = ({ groupDeals, handleShare, handleSuggestionSubmit, suggestion, setSuggestion, handleJoinGroupDeal, userData, currentStore, onDealClick }) => (
  <div className="p-4 pb-24 space-y-4 animate-fadeIn">
    <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 mb-4">
      <h2 className="font-bold text-[#9386e6] text-lg mb-1">Qonşu Gücü 🤝</h2>
      <p className="text-xs text-gray-600">Link paylaş, qiymətlər düşsün!</p>
    </div>

    {!currentStore && <p className="text-center text-gray-500">Zəhmət olmasa mağaza seçin.</p>}
    {currentStore && groupDeals.length === 0 && <p className="text-center text-gray-400">Bu filialda aktiv qrup təklifi yoxdur.</p>}

    {groupDeals.map(deal => {
      const isJoined = userData?.joinedDeals?.includes(deal.id);
      const progress = clampPercent(deal.participants, deal.targetParticipants);
      return (
        <div key={deal.id} onClick={() => onDealClick(deal.id)} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:border-purple-300 transition-colors">
          <div className="flex gap-4">
            <div className="text-5xl bg-gray-50 rounded-xl w-24 h-24 flex items-center justify-center">{deal.image}</div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 leading-tight">{deal.name}</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-2xl font-bold text-[#247f39]">{deal.currentPrice}₼</span>
                <span className="text-sm text-gray-400 line-through">{deal.originalPrice}₼</span>
              </div>
              <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded mt-1 inline-block">{deal.store}</span>
            </div>
          </div>
          <div className="mt-4 bg-gray-50 p-3 rounded-xl">
            <div className="flex justify-between text-xs mb-1 font-medium">
              <span>{deal.participants} nəfər</span>
              <span>Hədəf: {deal.targetParticipants}</span>
            </div>
            <ProgressBar value={progress} className="h-3" barClassName="bg-[#9386e6]" />
            <div className="mt-3 flex gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); handleJoinGroupDeal(deal.id, deal.participants, deal.targetParticipants); }}
                disabled={isJoined || deal.participants >= deal.targetParticipants}
                className={`flex-1 text-white py-2 rounded-lg font-medium text-sm transition-all ${isJoined ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#247f39] hover:bg-green-800 active:scale-95'}`}
              >
                {isJoined ? "Qoşuldunuz" : "Qoşul (+1)"}
              </button>
              <button onClick={(e) => { e.stopPropagation(); handleShare(deal.id); }} className="w-12 bg-purple-100 text-[#9386e6] rounded-lg flex items-center justify-center hover:bg-purple-200" aria-label="Share">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      );
    })}

    <div className="bg-gradient-to-br from-[#343a40] to-gray-800 rounded-2xl p-5 text-white mt-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-[#f1c40f] p-2 rounded-lg text-black"><Megaphone className="w-5 h-5" /></div>
        <h3 className="font-bold text-lg">Məhsul Təklif Et</h3>
      </div>
      <form onSubmit={handleSuggestionSubmit}>
        <input type="text" value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="Məsələn: Ariel 3kq..." className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white mb-3" />
        <button type="submit" className="w-full bg-[#f1c40f] text-black font-bold py-3 rounded-xl hover:bg-yellow-400">Göndər</button>
      </form>
    </div>
  </div>
);
