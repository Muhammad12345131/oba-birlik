import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Gamepad2, Play } from "lucide-react";

const MEMORY_SYMBOLS = ["🍎", "🍌", "🍇"];

const createMemoryDeck = () =>
  [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, id) => ({ id, emoji }));

export const GamesScreen = ({ addPoints, userData, checkGameEligibility, setToast }) => {
  const [activeGame, setActiveGame] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [solved, setSolved] = useState([]);
  const [canPlayMemory, setCanPlayMemory] = useState(true);

  // Opening memory should always start a fresh deck.
  const resetMemory = useCallback(() => {
    const items = ['🍎', '🍌', '🍇', '🍎', '🍌', '🍇'];
    setCards(items.sort(() => Math.random() - 0.5).map((emoji, id) => ({ id, emoji })));
    setFlipped([]);
    setSolved([]);
    setCanPlayMemory(true);
  }, []);

  useEffect(() => {
    if (activeGame === 'memory') resetMemory();
  }, [activeGame, resetMemory]);

  const startGame = (type) => {
    if (!checkGameEligibility(type)) {
      setToast("Bu oyun üçün gündəlik limitiniz bitib (3/3).");
      return;
    }
    setActiveGame(type);
  };

  const handleSpinWin = () => {
    setSpinning(true);
    const randomDeg = Math.floor(Math.random() * 360);
    const totalRotate = 1800 + randomDeg;
    setRotation(totalRotate);
    setTimeout(() => {
      setSpinning(false);
      const win = Math.random() > 0.5 ? 5 : 2;
      addPoints('spin', win);
      setToast(`Təbriklər! ${win} xal qazandınız.`);
      setActiveGame(null);
      setRotation(0);
    }, 3000);
  };

  const handleCardClick = (id) => {
    if (!canPlayMemory || flipped.length === 2 || flipped.includes(id) || solved.includes(id)) return;
    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);
    if (newFlipped.length === 2) {
      setCanPlayMemory(false);
      const [first, second] = newFlipped;
      const firstCard = cards.find(c => c.id === first);
      const secondCard = cards.find(c => c.id === second);
      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        setSolved(prev => {
          const next = [...prev, first, second];
          if (next.length === cards.length) {
            setTimeout(() => {
              addPoints('memory', 10);
              setToast("Təbriklər! 10 xal qazandınız.");
              setActiveGame(null);
            }, 500);
          }
          return next;
        });
        setFlipped([]);
        setCanPlayMemory(true);
      } else {
        setTimeout(() => { setFlipped([]); setCanPlayMemory(true); }, 1000);
      }
    }
  };

  if (activeGame === 'spin') {
    return (
      <div className="p-4 h-full flex flex-col items-center justify-center relative">
        <button onClick={() => !spinning && setActiveGame(null)} disabled={spinning} className="absolute top-4 left-4 flex items-center text-gray-500 font-bold disabled:opacity-50">
          <ChevronRight className="w-4 h-4 rotate-180" /> Geri
        </button>
        <h3 className="font-bold text-2xl text-[#247f39] mb-8">Şans Çarxı</h3>
        <div className="relative w-64 h-64 mb-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 z-20 text-[#343a40]">
            <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-[#343a40]" />
          </div>
          <div
            className="w-full h-full rounded-full border-4 border-[#343a40] overflow-hidden shadow-xl"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none',
              background: `conic-gradient(#f1c40f 0% 16.6%, #e74c3c 16.6% 33.3%, #247f39 33.3% 50%, #9386e6 50% 66.6%, #3498db 66.6% 83.3%, #f39c12 83.3% 100%)`
            }}
          >
            {[0, 60, 120, 180, 240, 300].map(deg => (
              <div key={deg} className="absolute w-full h-1 bg-white/20 top-1/2 left-0 -translate-y-1/2" style={{ transform: `rotate(${deg}deg)` }} />
            ))}
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gray-200 z-10 text-2xl">🎁</div>
        </div>
        <button onClick={handleSpinWin} disabled={spinning} className={`px-12 py-4 rounded-full font-bold shadow-lg transition-all ${spinning ? 'bg-gray-400 text-gray-200' : 'bg-[#247f39] text-white hover:scale-105'}`}>
          {spinning ? 'Uğurlar...' : 'FIRLAT'}
        </button>
        <p className="mt-4 text-xs text-gray-400">Gündəlik qalan şans: {Math.max(0, 3 - (userData?.games?.spin?.count || 0))}</p>
      </div>
    );
  }

  if (activeGame === 'memory') {
    return (
      <div className="p-4 h-full flex flex-col items-center justify-center relative">
        <button onClick={() => setActiveGame(null)} className="absolute top-4 left-4 flex items-center text-gray-500 font-bold">
          <ChevronRight className="w-4 h-4 rotate-180" /> Geri
        </button>
        <h3 className="font-bold text-2xl text-[#247f39] mb-4">Cütünü Tap</h3>
        <div className="grid grid-cols-3 gap-4 mb-6">
          {cards.map((card) => {
            const revealed = flipped.includes(card.id) || solved.includes(card.id);
            return (
              <div
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                className={`w-20 h-24 rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all duration-300 ${
                  revealed ? 'bg-white border-2 border-[#247f39]' : 'bg-[#247f39]'
                }`}
              >
                {revealed ? card.emoji : ''}
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs font-bold text-[#247f39]">Gündəlik qalan şans: {Math.max(0, 3 - (userData?.games?.memory?.count || 0))}</p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 animate-fadeIn">
      <div className="bg-gradient-to-r from-[#9386e6] to-[#7a6ac4] text-white p-6 rounded-3xl mb-6 text-center shadow-lg shadow-purple-200">
        <Gamepad2 className="w-12 h-12 mx-auto mb-2 opacity-80" />
        <h2 className="font-bold text-2xl mb-1">Oyna və Qazan!</h2>
        <p className="text-sm opacity-90">Gündəlik limit: Hər oyun üçün 3 dəfə.</p>
      </div>
      <div className="grid gap-4">
        <button onClick={() => startGame('spin')} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-4 hover:bg-gray-50 transition-colors text-left">
          <div className="w-16 h-16 bg-[#f1c40f]/20 rounded-xl flex items-center justify-center text-3xl">🎡</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-lg">OBA Çarxı</h3>
            <p className="text-xs text-gray-500">Qalan şans: {Math.max(0, 3 - (userData?.games?.spin?.count || 0))}</p>
          </div>
          <div className="bg-[#247f39] text-white p-2 rounded-full"><Play className="w-4 h-4 fill-current" /></div>
        </button>
        <button onClick={() => startGame('memory')} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-4 hover:bg-gray-50 transition-colors text-left">
          <div className="w-16 h-16 bg-[#247f39]/20 rounded-xl flex items-center justify-center text-3xl">🧩</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-lg">Cütünü Tap</h3>
            <p className="text-xs text-gray-500">Qalan şans: {Math.max(0, 3 - (userData?.games?.memory?.count || 0))}</p>
          </div>
          <div className="bg-[#247f39] text-white p-2 rounded-full"><Play className="w-4 h-4 fill-current" /></div>
        </button>
      </div>
    </div>
  );
};
