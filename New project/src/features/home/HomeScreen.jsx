import { ChevronRight, Clock, Info, Megaphone, Users, Zap } from "lucide-react";
import { clampPercent } from "../../lib/math";
import { ProgressBar } from "../../components/shared/ProgressBar";

export const HomeScreen = ({ setShowTutorial, setActiveTab, filteredFlashSales, generalCampaigns, filteredGroupDeals, currentStore, onDealClick }) => {
  const featuredDeal = filteredGroupDeals[0];
  const featuredProgress = featuredDeal ? clampPercent(featuredDeal.participants, featuredDeal.targetParticipants) : 0;

  return (
    <div className="p-4 pb-24 space-y-6 animate-fadeIn">
      <div onClick={() => setShowTutorial(true)} className="bg-gradient-to-r from-[#247f39] to-[#2ecc71] text-white p-3 rounded-xl shadow-md flex items-center justify-between cursor-pointer">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 p-1.5 rounded-lg"><Info className="w-4 h-4" /></div>
          <span className="text-xs font-bold">Yeni "Qonşu Endirimi" Sistemi!</span>
        </div>
        <ChevronRight className="w-4 h-4" />
      </div>

      <section>
        <div className="flex justify-between items-center mb-3 cursor-pointer" onClick={() => setActiveTab('flash-deals')}>
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <div className="bg-[#f1c40f] p-1 rounded text-[#343a40]"><Zap className="w-4 h-4" /></div>Sizin Filialda (Flash)
          </h2>
          <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-medium animate-pulse flex items-center gap-1">
            <Clock className="w-3 h-3" /> Hamısına bax
          </span>
        </div>
        {!currentStore && <div className="bg-yellow-50 p-4 rounded-xl text-center text-sm text-yellow-800 border border-yellow-200">Zəhmət olmasa yuxarıdan mağaza seçin.</div>}
        {currentStore && filteredFlashSales.length === 0 && (
          <div className="bg-gray-100 rounded-xl p-6 text-center border-2 border-dashed border-gray-300">
            <p className="text-xs text-gray-500">Bu filialda aktiv flash endirim yoxdur.</p>
          </div>
        )}
        {filteredFlashSales.length > 0 && (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {filteredFlashSales.slice(0, 3).map(item => (
              <div key={item.id} className="min-w-[160px] bg-white rounded-xl p-3 shadow-sm border-2 border-[#f1c40f]/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-[#f1c40f] text-[#343a40] text-[10px] px-2 py-1 rounded-bl-lg font-bold">{currentStore.name.replace('Filial ', '')}</div>
                <div className="text-4xl mb-2 text-center">{item.image}</div>
                <h3 className="font-medium text-sm truncate">{item.name}</h3>
                <div className="flex items-center gap-2 mt-auto pt-2">
                  <span className="font-bold text-[#247f39]">{item.price}₼</span>
                  <span className="text-xs text-gray-400 line-through">{item.oldPrice}₼</span>
                </div>
                <div className="mt-2 text-[10px] text-red-500 font-medium flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Son {item.stock} ədəd
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-blue-500" /> Ümumi Kampaniyalar
          </h2>
        </div>
        <div className="space-y-3">
          {generalCampaigns.length === 0
            ? <p className="text-xs text-gray-400">Yüklənir...</p>
            : generalCampaigns.map(camp => (
              <div key={camp.id} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-4 border border-gray-100">
                <div className="bg-blue-50 text-3xl w-14 h-14 flex items-center justify-center rounded-lg">{camp.image}</div>
                <div>
                  <h3 className="font-bold text-sm text-gray-800">{camp.name}</h3>
                  <p className="text-xs text-blue-600 font-medium mt-1">{camp.discount}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{camp.description}</p>
                </div>
              </div>
            ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#9386e6]" /> Günün Birlik Təklifləri
          </h2>
          <button onClick={() => setActiveTab('birlik')} className="text-xs text-[#247f39] font-medium">Hamısına bax</button>
        </div>
        {featuredDeal ? (
          <div
            onClick={() => onDealClick(featuredDeal.id)}
            className="bg-[#9386e6] rounded-2xl p-4 text-white shadow-lg shadow-purple-200 cursor-pointer transition-transform active:scale-95"
          >
            <div className="flex gap-4">
              <div className="bg-white/20 rounded-xl p-2 w-20 h-20 flex items-center justify-center text-4xl">
                {featuredDeal.image}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">{featuredDeal.name}</h3>
                <div className="flex justify-between items-end mt-1">
                  <div>
                    <p className="text-xs opacity-80">Qrup qiyməti</p>
                    <p className="font-bold text-xl">{featuredDeal.currentPrice}₼</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80">Qalan yer</p>
                    <p className="font-bold">{Math.max(0, featuredDeal.targetParticipants - featuredDeal.participants)} nəfər</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <ProgressBar value={featuredProgress} className="h-2 bg-black/20" barClassName="bg-[#f1c40f]" />
              <p className="text-xs mt-2 text-center opacity-90">
                Daha {Math.max(0, featuredDeal.targetParticipants - featuredDeal.participants)} qonşu qoşulsa, endirim aktivləşəcək!
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-100 p-4 rounded-xl text-center text-gray-500 text-xs">
            Bu filialda aktiv birlik təklifi yoxdur.
          </div>
        )}
      </section>
    </div>
  );
};
