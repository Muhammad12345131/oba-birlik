import { useEffect, useState } from "react";
import { AlertCircle, Check, Loader2, Share2 } from "lucide-react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { clampPercent } from "../../lib/math";
import { BackButton } from "../../components/shared/BackButton";
import { ProgressBar } from "../../components/shared/ProgressBar";

export const SingleDealScreen = ({ dealId, handleJoinGroupDeal, handleShare, userData, onBack, subscribedStores }) => {
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!dealId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const unsub = onSnapshot(
      doc(db, "group_deals", dealId),
      (snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          setDeal({ id: snap.id, ...snap.data() });
          setError(null);
        } else {
          setDeal(null);
          setError("Təklif tapılmadı.");
        }
        setLoading(false);
      },
      (err) => {
        if (cancelled) return;
        console.error(err);
        setError("Yükləmə xətası baş verdi.");
        setLoading(false);
      }
    );
    return () => { cancelled = true; unsub(); };
  }, [dealId]);

  if (loading) return <div className="h-full flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-[#247f39] animate-spin" /></div>;
  if (error || !deal) return (
    <div className="h-full flex flex-col items-center justify-center text-gray-500 p-6">
      <p>{error || "Təklif tapılmadı."}</p>
      <button onClick={onBack} className="mt-4 text-[#247f39] font-bold">Geri</button>
    </div>
  );

  const isJoined = userData?.joinedDeals?.includes(deal.id);
  const isStoreSubscribed = subscribedStores.some(s => s.code === deal.storeCode);
  const progress = clampPercent(deal.participants, deal.targetParticipants);

  return (
    <div className="p-6 animate-fadeIn h-full bg-white flex flex-col">
      <BackButton onClick={onBack} className="self-start mb-6">Bütün Təkliflər</BackButton>

      <div className="flex-1 flex flex-col items-center">
        <div className="text-[100px] mb-6">{deal.image}</div>
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">{deal.name}</h1>
        <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-500 mb-6">{deal.store}</span>

        <div className="w-full bg-gray-50 p-6 rounded-3xl border border-gray-100 mb-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm text-gray-500">Cari Qiymət</p>
              <p className="text-3xl font-bold text-gray-400 line-through">{deal.originalPrice}₼</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Qrup Qiyməti</p>
              <p className="text-4xl font-bold text-[#247f39]">{deal.currentPrice}₼</p>
            </div>
          </div>

          <ProgressBar value={progress} className="h-4 mb-2" barClassName="bg-[#9386e6]" />
          <div className="flex justify-between text-xs font-bold text-gray-600">
            <span>{deal.participants} nəfər</span>
            <span>Hədəf: {deal.targetParticipants}</span>
          </div>
        </div>

        {!isStoreSubscribed && (
          <div className="w-full bg-red-50 p-3 rounded-xl mb-4 flex items-center gap-3 border border-red-100 text-red-600 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>Bu təklif yalnız <strong>{deal.store}</strong> filialı üçündür. Mağazalar bölməsindən əlavə edin.</p>
          </div>
        )}

        <div className="w-full space-y-3">
          <button
            onClick={() => handleJoinGroupDeal(deal.id, deal.participants, deal.targetParticipants)}
            disabled={isJoined || deal.participants >= deal.targetParticipants || !isStoreSubscribed}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
              isJoined || !isStoreSubscribed
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-[#247f39] text-white hover:bg-green-800 active:scale-95'
            }`}
          >
            {isJoined ? <><Check className="w-5 h-5" /> Qoşuldunuz</> : "Qoşul (+1)"}
          </button>
          <button onClick={() => handleShare(deal.id)} className="w-full py-4 rounded-xl font-bold text-[#9386e6] bg-purple-50 border border-purple-100 hover:bg-purple-100 flex items-center justify-center gap-2">
            <Share2 className="w-5 h-5" /> Dostunla Paylaş
          </button>
        </div>
      </div>
    </div>
  );
};
