import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  reload
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc,
  onSnapshot, 
  writeBatch,
  addDoc,
  updateDoc,
  serverTimestamp,
  increment,
  getDocs,
  arrayUnion,
  query,
  where,
  getDoc
} from "firebase/firestore";
import { 
  Home, Users, User, Clock, Share2, Check, Zap, MapPin, 
  Bell, ChevronRight, Trophy, Copy, Gamepad2, RefreshCw, 
  X, Play, QrCode, Store, Megaphone, Info, Plus, Trash2, 
  ClipboardList, Link, Gift, Database, Loader2, Lock, LogOut, Mail, Users2, AlertCircle, Map, Info as InfoIcon
} from 'lucide-react';

// --- FIREBASE KONFIQURASIYASI ---
const firebaseConfig = {
  apiKey: "AIzaSyCPP9b8j21VCAqrYhM0iuHKKCHRYZqlfdE",
  authDomain: "oba-birlik-a8c99.firebaseapp.com",
  projectId: "oba-birlik-a8c99",
  storageBucket: "oba-birlik-a8c99.firebasestorage.app",
  messagingSenderId: "156491713899",
  appId: "1:156491713899:web:090aa659e1fc6bb36f902e",
  measurementId: "G-VKZE9V9XL1"
};

// --- INIT FIREBASE ---
let app, auth, db;
try {
  const config = typeof __firebase_config !== 'undefined' 
    ? JSON.parse(__firebase_config) 
    : (firebaseConfig.apiKey ? firebaseConfig : null);

  if (config) {
    app = initializeApp(config);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (e) {
  console.error("Firebase init error:", e);
}

// --- CUSTOM TOAST NOTIFICATION COMPONENT (CLEAN DESIGN) ---
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[10000] animate-fadeIn w-11/12 max-w-sm">
      <div className="bg-white text-gray-800 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-gray-100">
        <div className="bg-green-100 p-1.5 rounded-full text-green-600">
            <Check className="w-4 h-4" />
        </div>
        <span className="text-sm font-medium flex-1">{message}</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// --- RANKING SYSTEM ---
const LEVELS = [
  { name: "Yeni Qonşu", min: 0, icon: "🌱" },
  { name: "Aktiv Alıcı", min: 500, icon: "🛒" },
  { name: "Təcrübəli Qonşu", min: 1000, icon: "🥉" },
  { name: "Sadiq Dost", min: 2000, icon: "🤝" },
  { name: "Qənaət Ustası", min: 3500, icon: "🥈" },
  { name: "Super Qonşu", min: 5000, icon: "🦸" },
  { name: "OBA Ulduzu", min: 7500, icon: "⭐" },
  { name: "Qızıl Tərəfdaş", min: 10000, icon: "🥇" },
  { name: "Platin Lider", min: 15000, icon: "💎" },
  { name: "OBA Əfsanəsi", min: 25000, icon: "👑" }
];

const calculateLevel = (points) => {
  const p = points || 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (p >= LEVELS[i].min) return LEVELS[i];
  }
  return LEVELS[0];
};

const getNextLevel = (points) => {
  const p = points || 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (p < LEVELS[i].min) return LEVELS[i];
  }
  return null; 
};

// --- SUB-COMPONENTS ---

const VerificationScreen = ({ user, checkVerification, handleLogout }) => (
  <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center z-50 relative">
    <div className="bg-yellow-50 p-6 rounded-full mb-6 animate-pulse">
      <Mail className="w-16 h-16 text-[#f1c40f]" />
    </div>
    <h1 className="text-2xl font-bold text-[#343a40] mb-2">Email Təsdiqi Lazımdır</h1>
    <p className="text-gray-500 mb-8">
      Zəhmət olmasa <strong>{user.email}</strong> ünvanına göndərilən linkə daxil olaraq hesabınızı təsdiqləyin.
    </p>
    <button onClick={checkVerification} className="w-full bg-[#247f39] text-white py-3 rounded-xl font-bold mb-3 hover:bg-green-700 transition-colors">Təsdiqlədim, Yoxla</button>
    <button onClick={handleLogout} className="text-gray-400 text-sm font-medium underline">Çıxış et</button>
  </div>
);

const AuthScreen = ({ 
  email, setEmail, 
  password, setPassword, 
  firstName, setFirstName,
  lastName, setLastName,
  referralCodeInput, setReferralCodeInput, 
  isRegistering, setIsRegistering, 
  authError, handleAuth 
}) => (
  <div className="min-h-screen bg-[#247f39] flex flex-col items-center justify-center p-6 text-white z-50 relative">
    <div className="bg-white p-4 rounded-full mb-6 shadow-xl"><Store className="w-12 h-12 text-[#247f39]" /></div>
    <h1 className="text-3xl font-bold mb-2">OBA BİRLİK</h1>
    <p className="opacity-80 mb-8 text-center">Qonşu marketiniz indi cibinizdə.</p>
    <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl text-gray-800">
      <h2 className="text-xl font-bold mb-4 text-center">{isRegistering ? "Qeydiyyat" : "Giriş"}</h2>
      {authError && <p className="text-red-500 text-xs mb-3 text-center bg-red-50 p-2 rounded flex items-center justify-center gap-2"><AlertCircle className="w-4 h-4"/> {authError}</p>}
      <form onSubmit={handleAuth} className="space-y-4">
        {isRegistering && (
          <div className="grid grid-cols-2 gap-2 animate-fadeIn">
            <div><label className="text-xs font-bold text-gray-500 ml-1">Ad</label><div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1"><input type="text" required value={firstName} onChange={e => setFirstName(e.target.value)} className="bg-transparent outline-none text-sm w-full" placeholder="Adınız" /></div></div>
            <div><label className="text-xs font-bold text-gray-500 ml-1">Soyad</label><div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1"><input type="text" required value={lastName} onChange={e => setLastName(e.target.value)} className="bg-transparent outline-none text-sm w-full" placeholder="Soyadınız" /></div></div>
          </div>
        )}
        <div><label className="text-xs font-bold text-gray-500 ml-1">Email</label><div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1"><Mail className="w-4 h-4 text-gray-400 mr-2" /><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="bg-transparent outline-none text-sm w-full" placeholder="email@example.com" /></div></div>
        <div><label className="text-xs font-bold text-gray-500 ml-1">Şifrə</label><div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1"><Lock className="w-4 h-4 text-gray-400 mr-2" /><input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="bg-transparent outline-none text-sm w-full" placeholder="******" /></div></div>
        {isRegistering && (<div className="animate-fadeIn"><label className="text-xs font-bold text-gray-500 ml-1">Referral Kodu (İstəyə bağlı)</label><div className="flex items-center bg-gray-50 border rounded-xl px-3 py-3 mt-1 border-dashed border-[#247f39]/50"><Users2 className="w-4 h-4 text-[#247f39] mr-2" /><input type="text" value={referralCodeInput} onChange={e => setReferralCodeInput(e.target.value)} className="bg-transparent outline-none text-sm w-full" placeholder="Məs: NATIQ2024" /></div></div>)}
        <button type="submit" className="w-full bg-[#f1c40f] text-[#343a40] py-3 rounded-xl font-bold hover:bg-yellow-400 transition-colors">{isRegistering ? "Qeydiyyatdan Keç" : "Daxil Ol"}</button>
      </form>
      <div className="mt-4 text-center"><button onClick={() => setIsRegistering(!isRegistering)} className="text-xs text-[#247f39] font-bold underline">{isRegistering ? "Artıq hesabım var? Giriş" : "Hesabınız yoxdur? Qeydiyyat"}</button></div>
    </div>
  </div>
);

// Added subscribedStores prop to check logic
const SingleDealScreen = ({ dealId, handleJoinGroupDeal, handleShare, userData, onBack, subscribedStores }) => {
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!dealId) return; 
    const fetchDeal = async () => {
      const docRef = doc(db, "group_deals", dealId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setDeal({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };
    fetchDeal();
  }, [dealId]);

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 text-[#247f39] animate-spin" /></div>;
  if (!deal) return <div className="h-full flex flex-col items-center justify-center text-gray-500"><p>Təklif tapılmadı.</p><button onClick={onBack} className="mt-4 text-[#247f39] font-bold">Geri</button></div>;

  const isJoined = userData?.joinedDeals?.includes(deal.id);
  // CHECK: User must be subscribed to the store
  const isStoreSubscribed = subscribedStores.some(s => s.code === deal.storeCode);

  return (
    <div className="p-6 animate-fadeIn h-full bg-white flex flex-col">
       <button onClick={onBack} className="self-start mb-6 flex items-center gap-2 text-gray-600 font-bold"><ChevronRight className="w-5 h-5 rotate-180" /> Bütün Təkliflər</button>
       
       <div className="flex-1 flex flex-col items-center">
         <div className="text-[100px] mb-6 animate-bounce">{deal.image}</div>
         <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">{deal.name}</h1>
         <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-500 mb-6">{deal.store}</span>
         
         <div className="w-full bg-gray-50 p-6 rounded-3xl border border-gray-100 mb-6">
            <div className="flex justify-between items-end mb-4">
               <div><p className="text-sm text-gray-500">Cari Qiymət</p><p className="text-3xl font-bold text-gray-400 line-through">{deal.originalPrice}₼</p></div>
               <div className="text-right"><p className="text-sm text-gray-500">Qrup Qiyməti</p><p className="text-4xl font-bold text-[#247f39]">{deal.currentPrice}₼</p></div>
            </div>
            
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden mb-2">
               <div className="h-full bg-[#9386e6] transition-all duration-1000" style={{ width: `${(deal.participants / deal.targetParticipants) * 100}%` }}></div>
            </div>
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
              className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${isJoined || !isStoreSubscribed ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-[#247f39] text-white hover:bg-green-800 active:scale-95'}`}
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

const GroupBuyScreen = ({ groupDeals, handleShare, handleSuggestionSubmit, suggestion, setSuggestion, handleJoinGroupDeal, userData, currentStore, onDealClick }) => (
  <div className="p-4 pb-24 space-y-4 animate-fadeIn">
    <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 mb-4"><h2 className="font-bold text-[#9386e6] text-lg mb-1">Qonşu Gücü 🤝</h2><p className="text-xs text-gray-600">Link paylaş, qiymətlər düşsün!</p></div>
    
    {!currentStore && <p className="text-center text-gray-500">Zəhmət olmasa mağaza seçin.</p>}
    {currentStore && groupDeals.length === 0 && <p className="text-center text-gray-400">Bu filialda aktiv qrup təklifi yoxdur.</p>}
    
    {groupDeals.map(deal => {
      const isJoined = userData?.joinedDeals?.includes(deal.id);
      return (
      <div key={deal.id} onClick={() => onDealClick(deal.id)} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:border-purple-300 transition-colors">
        <div className="flex gap-4">
          <div className="text-5xl bg-gray-50 rounded-xl w-24 h-24 flex items-center justify-center">{deal.image}</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 leading-tight">{deal.name}</h3>
            <div className="flex items-center gap-2 mt-2"><span className="text-2xl font-bold text-[#247f39]">{deal.currentPrice}₼</span><span className="text-sm text-gray-400 line-through">{deal.originalPrice}₼</span></div>
            <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded mt-1 inline-block">{deal.store}</span>
          </div>
        </div>
        <div className="mt-4 bg-gray-50 p-3 rounded-xl">
          <div className="flex justify-between text-xs mb-1 font-medium"><span>{deal.participants} nəfər</span><span>Hədəf: {deal.targetParticipants}</span></div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-[#9386e6]" style={{ width: `${(deal.participants / deal.targetParticipants) * 100}%` }}></div></div>
          <div className="mt-3 flex gap-2">
            <button 
              onClick={(e) => { e.stopPropagation(); handleJoinGroupDeal(deal.id, deal.participants, deal.targetParticipants); }} 
              disabled={isJoined || deal.participants >= deal.targetParticipants} 
              className={`flex-1 text-white py-2 rounded-lg font-medium text-sm transition-all ${isJoined ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#247f39] hover:bg-green-800 active:scale-95'}`}
            >
              {isJoined ? "Qoşuldunuz" : "Qoşul (+1)"}
            </button>
            <button onClick={(e) => { e.stopPropagation(); handleShare(deal.id); }} className="w-12 bg-purple-100 text-[#9386e6] rounded-lg flex items-center justify-center hover:bg-purple-200"><Share2 className="w-5 h-5" /></button>
          </div>
        </div>
      </div>
    )})}
    <div className="bg-gradient-to-br from-[#343a40] to-gray-800 rounded-2xl p-5 text-white mt-8">
      <div className="flex items-center gap-3 mb-4"><div className="bg-[#f1c40f] p-2 rounded-lg text-black"><Megaphone className="w-5 h-5" /></div><div><h3 className="font-bold text-lg">Məhsul Təklif Et</h3></div></div>
      <form onSubmit={handleSuggestionSubmit}>
        <input type="text" value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="Məsələn: Ariel 3kq..." className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white mb-3" />
        <button type="submit" className="w-full bg-[#f1c40f] text-black font-bold py-3 rounded-xl hover:bg-yellow-400">Göndər</button>
      </form>
    </div>
  </div>
);

// ... (Other components: StoresManagement, GamesScreen, PointsModal, etc. remain the same) ...
// Included them for completeness in the full file below

const StoresManagement = ({ subscribedStores, handleAddStore, handleRemoveStore, newStoreCode, setNewStoreCode, setToast }) => {
  const [showMap, setShowMap] = useState(false);
  return (
    <div className="p-4 pb-24 animate-fadeIn">
       <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2"><Store className="w-5 h-5 text-[#247f39]" /> Mağazalarım</h2>
          <a href="https://oba.az/branches/" target="_blank" rel="noreferrer" className="text-xs bg-[#247f39] text-white px-3 py-1.5 rounded-full flex items-center gap-1"><Map className="w-3 h-3" /> Xəritə</a>
        </div>
        <div className="space-y-3 mb-4">
          {subscribedStores.length === 0 && <p className="text-sm text-gray-400">Hələ heç bir mağazaya abunə deyilsiniz.</p>}
          {subscribedStores.map(store => (
            <div key={store.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border">
              <div className="flex items-center gap-3">
                <div className="bg-[#247f39]/10 p-2 rounded-full text-[#247f39]"><MapPin className="w-5 h-5" /></div>
                <div><p className="font-bold text-sm">{store.name}</p><p className="text-[10px] text-gray-500">Kod: {store.code}</p></div>
              </div>
              <button onClick={() => handleRemoveStore(store.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        {subscribedStores.length < 3 ? (
          <div className="flex gap-2 mt-2">
              <input type="text" placeholder="Kod (Məs: YAS01)" value={newStoreCode} onChange={(e) => setNewStoreCode(e.target.value)} className="flex-1 bg-gray-50 border rounded-xl px-4 py-2 text-sm uppercase" />
              <button onClick={handleAddStore} className="bg-[#247f39] text-white p-3 rounded-xl"><Plus className="w-5 h-5" /></button>
          </div>
        ) : (
          <div className="text-xs text-red-500 bg-red-50 p-2 rounded text-center">Maksimum 3 mağaza limiti dolub.</div>
        )}
      </div>
    </div>
  );
};

const GamesScreen = ({ addPoints, userData, checkGameEligibility, setToast }) => {
    // ... (Game Logic same as previous) ...
    const [activeGame, setActiveGame] = useState(null);
    const [spinning, setSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [solved, setSolved] = useState([]);
    const [canPlayMemory, setCanPlayMemory] = useState(true);
  
    useEffect(() => {
      if (activeGame === 'memory') {
         const items = ['🍎','🍌','🍇','🍎','🍌','🍇'];
         setCards(items.sort(() => Math.random() - 0.5).map((emoji, id) => ({ id, emoji })));
         setFlipped([]);
         setSolved([]);
         setCanPlayMemory(true);
      }
    }, [activeGame]);
  
    const startGame = (type) => {
      if (!checkGameEligibility(type)) { setToast("Bu oyun üçün gündəlik limitiniz bitib (3/3)."); return; }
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
        if (cards.find(c => c.id === first).emoji === cards.find(c => c.id === second).emoji) {
          setSolved([...solved, first, second]);
          setFlipped([]);
          setCanPlayMemory(true);
          if (solved.length + 2 === cards.length) {
              setTimeout(() => { addPoints('memory', 10); setToast("Təbriklər! 10 xal qazandınız."); setActiveGame(null); }, 500);
          }
        } else { setTimeout(() => { setFlipped([]); setCanPlayMemory(true); }, 1000); }
      }
    };
  
    if (activeGame === 'spin') {
      return (
        <div className="p-4 h-full flex flex-col items-center justify-center">
          <button onClick={() => setActiveGame(null)} disabled={spinning} className="absolute top-4 left-4 flex items-center text-gray-500 font-bold"><ChevronRight className="w-4 h-4 rotate-180" /> Geri</button>
          <h3 className="font-bold text-2xl text-[#247f39] mb-8">Şans Çarxı</h3>
          <div className="relative w-64 h-64 mb-10"><div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 z-20 text-[#343a40]"><div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-[#343a40]"></div></div><div className="w-full h-full rounded-full border-4 border-[#343a40] overflow-hidden shadow-xl" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none', background: `conic-gradient(#f1c40f 0% 16.6%, #e74c3c 16.6% 33.3%, #247f39 33.3% 50%, #9386e6 50% 66.6%, #3498db 66.6% 83.3%, #f39c12 83.3% 100%)` }}>{[0, 60, 120, 180, 240, 300].map(deg => (<div key={deg} className="absolute w-full h-1 bg-white/20 top-1/2 left-0 -translate-y-1/2" style={{ transform: `rotate(${deg}deg)` }}></div>))}</div><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gray-200 z-10 text-2xl">🎁</div></div>
          <button onClick={handleSpinWin} disabled={spinning} className={`px-12 py-4 rounded-full font-bold shadow-lg transition-all ${spinning ? 'bg-gray-400 text-gray-200' : 'bg-[#247f39] text-white hover:scale-105'}`}>{spinning ? 'Uğurlar...' : 'FIRLAT'}</button>
          <p className="mt-4 text-xs text-gray-400">Gündəlik qalan şans: {3 - (userData?.games?.spin?.count || 0)}</p>
        </div>
      );
    }
    if (activeGame === 'memory') {
      return (
        <div className="p-4 h-full flex flex-col items-center justify-center">
          <button onClick={() => setActiveGame(null)} className="absolute top-4 left-4 flex items-center text-gray-500 font-bold"><ChevronRight className="w-4 h-4 rotate-180" /> Geri</button>
          <h3 className="font-bold text-2xl text-[#247f39] mb-4">Cütünü Tap</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">{cards.map((card, i) => (<div key={i} onClick={() => handleCardClick(card.id)} className={`w-20 h-24 rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all duration-300 transform ${flipped.includes(card.id) || solved.includes(card.id) ? 'bg-white border-2 border-[#247f39] rotate-0' : 'bg-[#247f39] rotate-y-180'}`}>{(flipped.includes(card.id) || solved.includes(card.id)) ? card.emoji : ''}</div>))}</div>
          <p className="mt-2 text-xs font-bold text-[#247f39]">Gündəlik qalan şans: {3 - (userData?.games?.memory?.count || 0)}</p>
        </div>
      );
    }
    return (
      <div className="p-4 pb-24 animate-fadeIn">
        <div className="bg-gradient-to-r from-[#9386e6] to-[#7a6ac4] text-white p-6 rounded-3xl mb-6 text-center shadow-lg shadow-purple-200"><Gamepad2 className="w-12 h-12 mx-auto mb-2 opacity-80" /><h2 className="font-bold text-2xl mb-1">Oyna və Qazan!</h2><p className="text-sm opacity-90">Gündəlik limit: Hər oyun üçün 3 dəfə.</p></div>
        <div className="grid gap-4">
          <button onClick={() => startGame('spin')} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-4 hover:bg-gray-50 transition-colors text-left group"><div className="w-16 h-16 bg-[#f1c40f]/20 rounded-xl flex items-center justify-center text-3xl">🎡</div><div className="flex-1"><h3 className="font-bold text-gray-800 text-lg">OBA Çarxı</h3><p className="text-xs text-gray-500">Qalan şans: {3 - (userData?.games?.spin?.count || 0)}</p></div><div className="bg-[#247f39] text-white p-2 rounded-full"><Play className="w-4 h-4 fill-current" /></div></button>
          <button onClick={() => startGame('memory')} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-4 hover:bg-gray-50 transition-colors text-left group"><div className="w-16 h-16 bg-[#247f39]/20 rounded-xl flex items-center justify-center text-3xl">🧩</div><div className="flex-1"><h3 className="font-bold text-gray-800 text-lg">Cütünü Tap</h3><p className="text-xs text-gray-500">Qalan şans: {3 - (userData?.games?.memory?.count || 0)}</p></div><div className="bg-[#247f39] text-white p-2 rounded-full"><Play className="w-4 h-4 fill-current" /></div></button>
        </div>
      </div>
    );
};

const ProfileScreen = ({ userData, seedDatabase, handleLogout, handleCopyCode, setShowPointsModal }) => {
  const currentPoints = userData?.points || 0;
  const currentLevelInfo = calculateLevel(currentPoints);
  const nextLevel = getNextLevel(currentPoints);
  let progressPercent = 100;
  if (nextLevel) {
     const prevLevelMin = currentLevelInfo.min;
     const nextLevelMin = nextLevel.min;
     progressPercent = ((currentPoints - prevLevelMin) / (nextLevelMin - prevLevelMin)) * 100;
  }
  const qrCodeUrl = userData?.qrUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(userData.qrUrl)}` : null;

  return (
    <div className="p-4 pb-24 animate-fadeIn">
      <div className="flex flex-col items-center mb-6 mt-4">
        <div className="w-24 h-24 bg-gray-200 rounded-full mb-3 flex items-center justify-center border-4 border-[#247f39] relative">
           <User className="w-10 h-10 text-gray-400" />
           <div className="absolute -bottom-2 bg-white px-2 py-1 rounded-full text-xl shadow-sm border border-gray-100">{currentLevelInfo.icon}</div>
        </div>
        <h2 className="font-bold text-xl">{userData?.displayName}</h2>
        <div className="flex items-center gap-2 text-[#9386e6] font-medium text-sm mt-1 bg-purple-50 px-3 py-1 rounded-full"><Trophy className="w-4 h-4" /> {currentLevelInfo.name}</div>
      </div>
      {nextLevel && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="flex justify-between text-xs mb-2"><span className="text-gray-500 font-medium">Cari: {currentPoints} xal</span><span className="text-[#247f39] font-bold">Növbəti: {nextLevel.name} ({nextLevel.min} xal)</span></div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-[#9386e6] to-[#7a6ac4] transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div></div>
          <p className="text-xs text-center mt-2 text-gray-400">Növbəti səviyyəyə {nextLevel.min - currentPoints} xal qaldı</p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#f1c40f]/20 p-4 rounded-xl border border-[#f1c40f]"><p className="text-xs text-gray-600 mb-1">Ümumi Qənaət</p><p className="text-2xl font-bold text-[#343a40]">0.00₼</p></div>
        <div onClick={() => setShowPointsModal(true)} className="bg-[#247f39]/10 p-4 rounded-xl border border-[#247f39]/20 cursor-pointer active:scale-95 transition-transform"><p className="text-xs text-gray-600 mb-1">Bonus Xallar</p><p className="text-2xl font-bold text-[#247f39]">{currentPoints}</p></div>
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center mb-6">
        <p className="text-xs text-gray-500 mb-2">Müştəri Kodu</p>
        <div className="bg-white p-2 rounded-lg border-2 border-dashed border-gray-200">
           {qrCodeUrl ? <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" /> : <QrCode className="w-32 h-32 text-gray-300" />}
        </div>
        <p className="text-xs text-gray-400 mt-2 break-all text-center px-4">{userData?.qrUrl || "..."}</p>
      </div>
      <div className="bg-gradient-to-r from-[#343a40] to-gray-700 text-white p-5 rounded-2xl relative overflow-hidden mb-6">
        <div className="relative z-10"><h3 className="font-bold mb-2">Dostunu Gətir</h3><p className="text-sm text-gray-300 mb-4">Dostun ilk sifarişini edəndə hər ikiniz 100 xal qazanın!</p>
          <div className="flex gap-2 mb-3"><div className="bg-black/30 px-3 py-2 rounded-lg font-mono text-sm flex-1 text-center border border-white/10">{userData?.referralCode}</div><button onClick={handleCopyCode} className="bg-[#f1c40f] text-black px-4 rounded-lg font-bold hover:bg-yellow-400 active:scale-95 transition-all"><Copy className="w-5 h-5" /></button></div>
        </div>
      </div>
      <div className="bg-red-50 border-2 border-dashed border-red-200 p-4 rounded-xl text-center mb-4"><h3 className="font-bold text-red-800 mb-1 flex items-center justify-center gap-2"><Database className="w-4 h-4" /> Admin Paneli</h3><button onClick={() => seedDatabase(false)} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-red-600">Admin: Bazanı Doldur (Sıfırla)</button></div>
      <button onClick={handleLogout} className="w-full bg-gray-200 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2"><LogOut className="w-4 h-4" /> Çıxış</button>
  </div>
)};

const HomeScreen = ({ setShowTutorial, setActiveTab, filteredFlashSales, generalCampaigns, filteredGroupDeals, addToShoppingList, currentStore, onDealClick }) => (
  <div className="p-4 pb-24 space-y-6 animate-fadeIn">
    <div onClick={() => setShowTutorial(true)} className="bg-gradient-to-r from-[#247f39] to-[#2ecc71] text-white p-3 rounded-xl shadow-md flex items-center justify-between cursor-pointer"><div className="flex items-center gap-2"><div className="bg-white/20 p-1.5 rounded-lg"><Info className="w-4 h-4" /></div><span className="text-xs font-bold">Yeni "Qonşu Endirimi" Sistemi!</span></div><ChevronRight className="w-4 h-4" /></div>
    
    <section>
      <div className="flex justify-between items-center mb-3 cursor-pointer" onClick={() => setActiveTab('flash-deals')}><h2 className="font-bold text-gray-800 flex items-center gap-2"><div className="bg-[#f1c40f] p-1 rounded text-[#343a40]"><Zap className="w-4 h-4" /></div>Sizin Filialda (Flash)</h2><span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-medium animate-pulse flex items-center gap-1"><Clock className="w-3 h-3" /> Hamısına bax</span></div>
      {!currentStore && <div className="bg-yellow-50 p-4 rounded-xl text-center text-sm text-yellow-800 border border-yellow-200">Zəhmət olmasa yuxarıdan mağaza seçin.</div>}
      {currentStore && filteredFlashSales.length === 0 && <div className="bg-gray-100 rounded-xl p-6 text-center border-2 border-dashed border-gray-300"><p className="text-xs text-gray-500">Bu filialda aktiv flash endirim yoxdur.</p></div>}
      {filteredFlashSales.length > 0 && 
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">{filteredFlashSales.slice(0, 3).map(item => (
          <div key={item.id} className="min-w-[160px] bg-white rounded-xl p-3 shadow-sm border-2 border-[#f1c40f]/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 bg-[#f1c40f] text-[#343a40] text-[10px] px-2 py-1 rounded-bl-lg font-bold">{currentStore.name.replace('Filial ', '')}</div>
            <div className="text-4xl mb-2 text-center">{item.image}</div>
            <h3 className="font-medium text-sm truncate">{item.name}</h3>
            <div className="flex items-center gap-2 mt-auto pt-2"><span className="font-bold text-[#247f39]">{item.price}₼</span><span className="text-xs text-gray-400 line-through">{item.oldPrice}₼</span></div>
            <div className="mt-2 text-[10px] text-red-500 font-medium flex items-center gap-1"><Zap className="w-3 h-3" /> Son {item.stock} ədəd</div>
          </div>))}
        </div>
      }
    </section>

    <section>
      <div className="flex justify-between items-center mb-3"><h2 className="font-bold text-gray-800 flex items-center gap-2"><Megaphone className="w-5 h-5 text-blue-500" /> Ümumi Kampaniyalar</h2></div>
      <div className="space-y-3">
        {generalCampaigns.length === 0 ? <p className="text-xs text-gray-400">Yüklənir...</p> : generalCampaigns.map(camp => (
          <div key={camp.id} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-4 border border-gray-100"><div className="bg-blue-50 text-3xl w-14 h-14 flex items-center justify-center rounded-lg">{camp.image}</div><div><h3 className="font-bold text-sm text-gray-800">{camp.name}</h3><p className="text-xs text-blue-600 font-medium mt-1">{camp.discount}</p><p className="text-[10px] text-gray-400 mt-0.5">{camp.description}</p></div></div>
        ))}
      </div>
    </section>

    <section>
      <div className="flex justify-between items-center mb-3"><h2 className="font-bold text-gray-800 flex items-center gap-2"><Users className="w-5 h-5 text-[#9386e6]" /> Günün Birlik Təklifləri</h2><button onClick={() => setActiveTab('birlik')} className="text-xs text-[#247f39] font-medium">Hamısına bax</button></div>
      {/* SHOW 1 SAMPLE GROUP DEAL ON HOME */}
      {filteredGroupDeals.length > 0 ? (
        <div 
            onClick={() => onDealClick(filteredGroupDeals[0].id)}
            className="bg-[#9386e6] rounded-2xl p-4 text-white shadow-lg shadow-purple-200 cursor-pointer transition-transform active:scale-95"
        >
          <div className="flex gap-4">
            <div className="bg-white/20 rounded-xl p-2 w-20 h-20 flex items-center justify-center text-4xl">
              {filteredGroupDeals[0].image}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">{filteredGroupDeals[0].name}</h3>
              <div className="flex justify-between items-end mt-1">
                <div>
                  <p className="text-xs opacity-80">Qrup qiyməti</p>
                  <p className="font-bold text-xl">{filteredGroupDeals[0].currentPrice}₼</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-80">Qalan yer</p>
                  <p className="font-bold">{filteredGroupDeals[0].targetParticipants - filteredGroupDeals[0].participants} nəfər</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 bg-black/20 rounded-full overflow-hidden">
              <div className="h-full bg-[#f1c40f] transition-all duration-1000" style={{ width: `${(filteredGroupDeals[0].participants / filteredGroupDeals[0].targetParticipants) * 100}%` }}></div>
            </div>
            <p className="text-xs mt-2 text-center opacity-90">Daha {filteredGroupDeals[0].targetParticipants - filteredGroupDeals[0].participants} qonşu qoşulsa, endirim aktivləşəcək!</p>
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

const AllFlashDealsScreen = ({ setActiveTab, filteredFlashSales, addToShoppingList, currentStore }) => (
  <div className="p-4 pb-24 animate-fadeIn">
    <div className="flex items-center gap-2 mb-4">
      <button onClick={() => setActiveTab('home')} className="bg-gray-100 p-2 rounded-full"><ChevronRight className="w-5 h-5 rotate-180" /></button>
      <h2 className="font-bold text-xl text-gray-800">Flash Endirimlər</h2>
    </div>
    
    {!currentStore ? (
       <div className="text-center py-10 text-gray-500">Mağaza seçilməyib.</div>
    ) : filteredFlashSales.length === 0 ? (
       <div className="text-center py-10 text-gray-400">Bu filialda endirim yoxdur.</div> 
    ) : (
      <div className="grid grid-cols-2 gap-4">
        {filteredFlashSales.map(item => (
          <div key={item.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 relative overflow-hidden flex flex-col">
            <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded-bl-lg font-bold">-{Math.round(((item.oldPrice - item.price)/item.oldPrice)*100)}%</div>
            <div className="text-5xl mb-3 text-center py-2">{item.image}</div>
            <h3 className="font-bold text-sm text-gray-800 truncate">{item.name}</h3>
            <div className="flex items-center gap-2 mt-auto pt-2"><span className="font-bold text-lg text-[#247f39]">{item.price}₼</span><span className="text-xs text-gray-400 line-through">{item.oldPrice}₼</span></div>
            <button onClick={() => addToShoppingList(item)} className="w-full mt-3 bg-[#343a40] text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 active:bg-black active:scale-95 transition-all"><ClipboardList className="w-3 h-3" /> Qeyd al</button>
          </div>
        ))}
      </div>
    )}
  </div>
);

const TutorialModal = ({ setShowTutorial }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn" style={{zIndex: 200}}>
    <div className="bg-white rounded-3xl w-full max-w-lg p-6 relative">
      <button onClick={() => setShowTutorial(false)} className="absolute top-4 right-4 bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition-colors cursor-pointer" style={{zIndex: 201}}><X className="w-5 h-5 text-gray-600" /></button>
      <h2 className="text-2xl font-bold text-[#247f39] text-center mb-4">Xoş Gəldiniz!</h2>
      <div className="space-y-4">
        <div className="flex gap-3 items-center bg-green-50 p-3 rounded-xl"><QrCode className="text-[#247f39]" /> <div><h4 className="font-bold">1. Qonşu Ol</h4><p className="text-xs text-gray-600">Mağazada QR kodu oxudaraq filialımıza abunə olun.</p></div></div>
        <div className="flex gap-3 items-center bg-yellow-50 p-3 rounded-xl"><Bell className="text-[#f1c40f]" /> <div><h4 className="font-bold">2. Bildiriş Al</h4><p className="text-xs text-gray-600">Yalnız sizin mağazaya aid flash endirimləri ilk siz görün.</p></div></div>
      </div>
      <button onClick={() => setShowTutorial(false)} className="w-full bg-[#247f39] text-white py-3 rounded-xl font-bold mt-6 hover:bg-[#1e6b30] transition-colors">Aydındır, Başlayaq!</button>
    </div>
  </div>
);

const ShoppingListModal = ({ shoppingList, removeFromShoppingList, setShowShoppingList, currentStore }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center animate-fadeIn" style={{zIndex: 200}}>
    <div className="bg-white w-full sm:max-w-md h-[80vh] sm:h-auto sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col">
      <div className="p-4 border-b flex justify-between items-center"><h2 className="font-bold flex gap-2"><ClipboardList className="w-5 h-5 text-[#247f39]" /> Siyahım</h2><button onClick={() => setShowShoppingList(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X className="w-5 h-5 text-gray-600" /></button></div>
      <div className="p-4 flex-1 overflow-y-auto">
        {shoppingList.length === 0 ? <p className="text-center text-gray-400 py-10">Siyahı boşdur.</p> : shoppingList.map(i => (
          <div key={i.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border mb-2">
            <div className="text-2xl">{i.image}</div>
            <div className="flex-1">
                <p className="font-bold text-sm">{i.name}</p>
                <p className="text-xs text-[#247f39] font-bold">{i.price}₼</p>
                <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> {i.store ? i.store.replace('Filial ', '') : 'Ümumi'}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeFromShoppingList(i.id); }} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 cursor-pointer pointer-events-auto"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-gray-100">
         <div className="flex justify-between items-center mb-4">
           <span className="text-sm text-gray-500">Ümumi təxmini:</span>
           <span className="font-bold text-xl text-[#247f39]">{shoppingList.reduce((acc, item) => acc + (item.price || 0), 0).toFixed(2)}₼</span>
         </div>
         <button onClick={() => setShowShoppingList(false)} className="w-full bg-[#343a40] text-white py-3 rounded-xl font-bold">Bağla</button>
      </div>
    </div>
  </div>
);

const NotificationsModal = ({ filteredFlashSales, setActiveTab, setShowNotifications, currentStore }) => (
  <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end sm:items-start sm:justify-end sm:p-4 justify-center animate-fadeIn" onClick={() => setShowNotifications(false)} style={{zIndex: 200}}>
    <div className="bg-white w-full sm:w-80 sm:rounded-2xl rounded-t-3xl shadow-2xl flex flex-col sm:mt-16 overflow-hidden" onClick={e => e.stopPropagation()}>
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"><h2 className="font-bold text-sm flex items-center gap-2"><Bell className="w-4 h-4 text-[#f1c40f]" /> Bildirişlər</h2><button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-gray-100 rounded-full"><X className="w-4 h-4" /></button></div>
      <div className="p-2 max-h-[60vh] overflow-y-auto">
          {filteredFlashSales.length === 0 && <p className="text-xs text-center text-gray-400 p-4">Bu filialda yeni bildiriş yoxdur.</p>}
          {filteredFlashSales.map(item => (
          <div key={item.id} className="p-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer" onClick={() => { setActiveTab('flash-deals'); setShowNotifications(false); }}>
            <div className="flex justify-between items-start mb-1">
                <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold">Flash Endirim</span>
                {/* Store Name Badge in Notification */}
                <span className="text-[10px] text-gray-400">{currentStore?.name ? currentStore.name.replace('Filial ', '') : item.storeCode}</span>
            </div>
            <p className="text-sm font-medium text-gray-800 mt-1">{item.name} endirimdə!</p>
            <p className="text-xs text-gray-500 mt-1">{item.timeLeft} qalıb • {item.price}₼</p>
         </div>))}
      </div>
    </div>
  </div>
);

const PointsModal = ({ userPoints, setShowPointsModal }) => {
  const currentLevelInfo = calculateLevel(userPoints);
  const nextLevel = getNextLevel(userPoints);
  
  let progressPercent = 100;
  let target = userPoints;
  
  if (nextLevel) {
     const prevLevelMin = currentLevelInfo.min;
     const nextLevelMin = nextLevel.min;
     target = nextLevel.min;
     progressPercent = ((userPoints - prevLevelMin) / (nextLevelMin - prevLevelMin)) * 100;
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn" style={{zIndex: 200}} onClick={() => setShowPointsModal(false)}>
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
        <div className="absolute top-0 left-0 w-full h-24 bg-[#f1c40f]"></div>
        <button onClick={() => setShowPointsModal(false)} className="absolute top-4 right-4 bg-black/10 p-2 rounded-full text-white cursor-pointer hover:bg-black/20 z-[201]"><X className="w-5 h-5" /></button>
        <div className="relative pt-8 px-6 pb-6 text-center overflow-y-auto">
          <div className="bg-white rounded-full w-20 h-20 mx-auto flex items-center justify-center shadow-lg border-4 border-white mb-3 text-3xl">{currentLevelInfo.icon}</div>
          <h2 className="font-bold text-2xl text-[#343a40] mb-1">{userPoints} Xal</h2>
          <p className="text-sm text-gray-500 font-medium mb-4">{currentLevelInfo.name}</p>
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6 text-left">
            <div className="flex justify-between items-end mb-2">
              <span className="font-bold text-sm text-[#247f39]">{nextLevel ? `Növbəti: ${nextLevel.name}` : "Maksimum Səviyyə"}</span>
              <span className="text-xs text-gray-400">{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
               <div className="h-full bg-gradient-to-r from-[#f1c40f] to-[#f39c12] transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
            </div>
            {nextLevel && (
                <p className="text-xs text-gray-500">
                  Daha <span className="font-bold text-[#343a40]">{target - userPoints}</span> xal toplayın.
                </p>
            )}
          </div>
          
          <div className="mt-4 w-full text-left">
            <h4 className="font-bold text-gray-700 mb-2 text-sm">Səviyyələr</h4>
            <div className="space-y-2">
              {LEVELS.map((lvl) => (
                <div key={lvl.name} className={`flex justify-between items-center text-xs p-2 rounded ${currentLevelInfo.name === lvl.name ? 'bg-[#247f39]/10 border border-[#247f39] font-bold text-[#247f39]' : 'bg-gray-50 text-gray-500'}`}>
                  <span className="flex items-center gap-2 text-base">{lvl.icon} <span className="text-xs">{lvl.name}</span></span>
                  <span>{lvl.min} xal</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
const ObaApp = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [userData, setUserData] = useState(null);
  const [shoppingList, setShoppingList] = useState([]);
  const [subscribedStores, setSubscribedStores] = useState([]);
  const [localFlashSales, setLocalFlashSales] = useState([]);
  const [groupDeals, setGroupDeals] = useState([]);
  const [generalCampaigns, setGeneralCampaigns] = useState([]);
  const [currentStore, setCurrentStore] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [lastWin, setLastWin] = useState(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [newStoreCode, setNewStoreCode] = useState("");
  const [suggestionSent, setSuggestionSent] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState("");
  const [referralCodeInput, setReferralCodeInput] = useState("");

  const [deepLinkDealId, setDeepLinkDealId] = useState(null);

  const showToast = (msg) => { setToastMessage(msg); };

  // --- DEEP LINKING HANDLER ---
  useEffect(() => {
    const checkDeepLink = () => {
        const path = window.location.pathname;
        if (path.startsWith('/deal/')) {
            const idParts = path.split('/deal/');
            if (idParts.length > 1) {
                const id = idParts[1].replace('/', ''); // Clean trailing slash
                if (id) {
                    setDeepLinkDealId(id);
                    setActiveTab('single-deal');
                }
            }
        }
    };
    checkDeepLink();
  }, [user]); // Re-check on user login to ensure redirect works

  useEffect(() => {
    if (!auth) { setAuthLoading(false); return; }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.isAnonymous) { signOut(auth); } 
      else { setUser(currentUser); }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const userRef = doc(db, "users", user.uid);
    const unsubUser = onSnapshot(userRef, async (docSnap) => {
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      } else {
        const randomCode = Math.floor(100000 + Math.random() * 900000);
        const qrUrl = `https://oba-birlik-a8c99.web.app/user/${randomCode}`;
        const newProfile = {
          displayName: user.displayName || user.email.split('@')[0],
          email: user.email,
          referralCode: `OBA${randomCode}`,
          qrCode: `${Math.floor(10000000000 + Math.random() * 90000000000)}`,
          qrUrl: qrUrl,
          points: 50, // Updated to 50
          level: "Yeni Qonşu",
          games: { spin: { count: 0, lastPlayed: null }, memory: { count: 0, lastPlayed: null } },
          joinedDeals: [],
          createdAt: serverTimestamp()
        };
        await setDoc(userRef, newProfile);
      }
    });

    const unsubStores = onSnapshot(collection(db, `users/${user.uid}/stores`), (snap) => {
      const stores = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setSubscribedStores(stores);
      if (stores.length > 0 && !currentStore) setCurrentStore(stores[0]);
    });

    const unsubList = onSnapshot(collection(db, `users/${user.uid}/shopping_list`), (snap) => {
      setShoppingList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubFlash = onSnapshot(collection(db, 'flash_deals'), (snap) => setLocalFlashSales(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubGroup = onSnapshot(collection(db, 'group_deals'), (snap) => setGroupDeals(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubCampaigns = onSnapshot(collection(db, 'general_campaigns'), (snap) => setGeneralCampaigns(snap.docs.map(d => ({ id: d.id, ...d.data() }))));

    return () => { unsubUser(); unsubStores(); unsubList(); unsubFlash(); unsubGroup(); unsubCampaigns(); };
  }, [user]);

  const filteredFlashSales = localFlashSales.filter(item => {
    if (!currentStore) return false;
    return item.storeCode === currentStore.code;
  });
  
  const filteredGroupDeals = groupDeals.filter(item => {
     if (!currentStore) return false;
     return item.storeCode === currentStore.code;
  });

  useEffect(() => { setNotificationCount(filteredFlashSales.length); }, [filteredFlashSales]);

  // --- ACTIONS ---
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      if (isRegistering) {
        if (!firstName || !lastName) { setAuthError("Ad və Soyad mütləqdir!"); return; }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;
        await sendEmailVerification(newUser);
        if (referralCodeInput.trim()) {
           const usersRef = collection(db, "users");
           const q = query(usersRef, where("referralCode", "==", referralCodeInput.trim()));
           const querySnapshot = await getDocs(q);
           if (!querySnapshot.empty) {
             const referrerDoc = querySnapshot.docs[0];
             await updateDoc(referrerDoc.ref, { points: increment(100) });
             showToast("Referral bonusu tətbiq edildi! Dəvət edən şəxs 100 xal qazandı.");
           }
        }
        const randomCode = Math.floor(100000 + Math.random() * 900000);
        const qrUrl = `https://oba-birlik-a8c99.web.app/user/${randomCode}`;
        const newProfile = {
          displayName: `${firstName} ${lastName}`,
          email: newUser.email,
          referralCode: `OBA${randomCode}`,
          qrCode: `${Math.floor(10000000000 + Math.random() * 90000000000)}`,
          qrUrl: qrUrl,
          points: 50, // Updated to 50
          level: "Yeni Qonşu",
          games: { spin: { count: 0, lastPlayed: null }, memory: { count: 0, lastPlayed: null } },
          joinedDeals: [],
          createdAt: serverTimestamp()
        };
        await setDoc(doc(db, "users", newUser.uid), newProfile);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) { setAuthError(err.message.replace("Firebase: ", "")); }
  };

  const handleLogout = () => signOut(auth);
  const checkVerification = async () => { if (user) { await reload(user); if (user.emailVerified) { showToast("Təşəkkürlər! Hesabınız təsdiqləndi."); setUser({...user, emailVerified: true}); } else { showToast("Hələ təsdiqlənməyib. Emailinizi yoxlayın."); } } };

  const checkGameEligibility = (gameType) => {
    if (!userData || !userData.games || !userData.games[gameType]) return true; 
    const gameData = userData.games[gameType];
    if (!gameData.lastPlayed) return true;
    const lastPlayedDate = gameData.lastPlayed.toDate ? gameData.lastPlayed.toDate() : new Date();
    const today = new Date();
    const isSameDay = lastPlayedDate.getDate() === today.getDate() && lastPlayedDate.getMonth() === today.getMonth() && lastPlayedDate.getFullYear() === today.getFullYear();
    if (isSameDay && gameData.count >= 3) return false;
    return true;
  };

  const handleGameReward = async (gameType, amount) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    const today = new Date();
    const gameData = userData?.games?.[gameType];
    const lastPlayedDate = gameData?.lastPlayed?.toDate ? gameData.lastPlayed.toDate() : null;
    let isNewDay = true;
    if (lastPlayedDate) { isNewDay = lastPlayedDate.getDate() !== today.getDate() || lastPlayedDate.getMonth() !== today.getMonth() || lastPlayedDate.getFullYear() !== today.getFullYear(); }
    const newCount = isNewDay ? 1 : increment(1);
    setLastWin(`+${amount}`);
    setTimeout(() => setLastWin(null), 3000);
    await updateDoc(userRef, { points: increment(amount), [`games.${gameType}.lastPlayed`]: serverTimestamp(), [`games.${gameType}.count`]: newCount });
  };

  const seedDatabase = async (auto = false) => {
    if (!db) return;
    if (!auto && !confirm("Baza sıfırlanıb yenidən doldurulsun? (Köhnə məlumatlar silinəcək)")) return;
    try {
      const batch = writeBatch(db);
      const collections = ['general_campaigns', 'flash_deals', 'group_deals', 'stores'];
      for (const col of collections) { const snap = await getDocs(collection(db, col)); snap.forEach(doc => batch.delete(doc.ref)); }
      const campaigns = [{ name: "Bütün Yuyucu Tozlar", discount: "-20%", image: "🧼", description: "Persil, Ariel və OBA brendli bütün tozlara şamil olunur." }, { name: "Şirniyyat Festivalı", discount: "3 al 2 ödə", image: "🍪", description: "Seçilmiş 50+ növ şirniyyatda keçərlidir." }];
      campaigns.forEach(c => batch.set(doc(collection(db, 'general_campaigns')), c));
      const stores = [{ code: "YAS01", name: "Filial Yasamal 1" }, { code: "YAS02", name: "Filial Yasamal 2" }, { code: "ECEMI1", name: "Filial M. Əcəmi" }, { code: "AHMEDLI1", name: "Filial Əhmədli" }];
      stores.forEach(s => batch.set(doc(collection(db, 'stores')), s));
      const flashYAS01 = [{ name: "Təndir Çörəyi", price: 0.55, oldPrice: 0.70, timeLeft: "35 dəq", stock: 5, image: "🥖", storeCode: "YAS01", store: "Filial Yasamal 1" }, { name: "Cola 1L", price: 1.60, oldPrice: 2.00, timeLeft: "10 dəq", stock: 20, image: "🥤", storeCode: "YAS01", store: "Filial Yasamal 1" }, { name: "Kənd Qatığı", price: 2.10, oldPrice: 2.60, timeLeft: "45 dəq", stock: 2, image: "🥣", storeCode: "YAS01", store: "Filial Yasamal 1" }];
      const flashAHMEDLI1 = [{ name: "Kənd Yumurtası (10)", price: 2.20, oldPrice: 2.80, timeLeft: "1 saat", stock: 100, image: "🥚", storeCode: "AHMEDLI1", store: "Filial Əhmədli" }, { name: "Banan (kq)", price: 2.80, oldPrice: 3.50, timeLeft: "2 saat", stock: 10, image: "🍌", storeCode: "AHMEDLI1", store: "Filial Əhmədli" }];
      [...flashYAS01, ...flashAHMEDLI1].forEach(f => batch.set(doc(collection(db, 'flash_deals')), f));
      
      // NEW GROUP PRODUCTS
      const groupYAS01 = [
        { name: "OBA Yağ 5L", currentPrice: 15.20, originalPrice: 17.50, targetPrice: 14.50, participants: 85, targetParticipants: 100, image: "🌻", timeLeft: "2 gün", isHot: true, storeCode: "YAS01", store: "Filial Yasamal 1" },
        { name: "Yuyucu Toz 3kq", currentPrice: 9.50, originalPrice: 11.00, targetPrice: 8.20, participants: 30, targetParticipants: 60, image: "🧼", timeLeft: "3 gün", isHot: false, storeCode: "YAS01", store: "Filial Yasamal 1" },
        { name: "Un 5kq", currentPrice: 5.50, originalPrice: 6.80, targetPrice: 4.90, participants: 40, targetParticipants: 80, image: "🌾", timeLeft: "1 gün", isHot: false, storeCode: "YAS01", store: "Filial Yasamal 1" }
      ];
      const groupAHMEDLI1 = [
         { name: "Düyü 3kq", currentPrice: 6.80, originalPrice: 8.20, targetPrice: 6.20, participants: 12, targetParticipants: 50, image: "🍚", timeLeft: "1 gün", isHot: false, storeCode: "AHMEDLI1", store: "Filial Əhmədli" },
         { name: "Qənd 2kg", currentPrice: 3.20, originalPrice: 3.80, targetPrice: 2.80, participants: 55, targetParticipants: 80, image: "🍬", timeLeft: "5 saat", isHot: true, storeCode: "AHMEDLI1", store: "Filial Əhmədli" },
         { name: "Makaron 2kg", currentPrice: 2.50, originalPrice: 3.20, targetPrice: 2.10, participants: 25, targetParticipants: 60, image: "🍝", timeLeft: "2 gün", isHot: true, storeCode: "AHMEDLI1", store: "Filial Əhmədli" }
      ];
      const groupECEMI1 = [
        { name: "Çay 500qr", currentPrice: 8.50, originalPrice: 10.00, targetPrice: 7.20, participants: 15, targetParticipants: 50, image: "☕", timeLeft: "3 gün", isHot: false, storeCode: "ECEMI1", store: "Filial M. Əcəmi" },
        { name: "Kərə Yağı 1kg", currentPrice: 14.00, originalPrice: 16.50, targetPrice: 12.80, participants: 70, targetParticipants: 90, image: "🧈", timeLeft: "12 saat", isHot: true, storeCode: "ECEMI1", store: "Filial M. Əcəmi" }
      ];
      
      [...groupYAS01, ...groupAHMEDLI1, ...groupECEMI1].forEach(g => batch.set(doc(collection(db, 'group_deals')), g));

      await batch.commit();
      if (!auto) showToast("Baza uğurla sıfırlandı və yeniləndi!");
    } catch (err) { console.error(err); if (!auto) showToast("Xəta: " + err.message); }
  };

  const handleAddStore = async () => {
    if (!user || !newStoreCode.trim()) return;
    if (subscribedStores.length >= 3) { showToast("Maksimum 3 mağaza abunə ola bilərsiniz!"); return; }
    const code = newStoreCode.toUpperCase();
    if (subscribedStores.find(s => s.code === code)) { showToast("Bu mağaza artıq var!"); return; }
    const q = query(collection(db, "stores"), where("code", "==", code));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) { showToast("Bu kodla mağaza tapılmadı! (Məs: YAS01, AHMEDLI1)"); return; }
    const storeData = querySnapshot.docs[0].data();
    await addDoc(collection(db, `users/${user.uid}/stores`), { ...storeData, active: true, addedAt: serverTimestamp() });
    setNewStoreCode("");
    showToast(`${storeData.name} əlavə olundu!`);
  };
  const handleRemoveStore = async (id) => await deleteDoc(doc(db, `users/${user.uid}/stores`, id));
  
  const addToShoppingList = async (item) => {
    if (!user) return;
    if (shoppingList.find(i => i.name === item.name)) { showToast("Siyahıda var."); return; }
    await addDoc(collection(db, `users/${user.uid}/shopping_list`), { ...item, store: currentStore ? currentStore.name : item.store });
    showToast("Məhsul siyahıya əlavə olundu");
  };
  const removeFromShoppingList = async (id) => {
    if (!user) return;
    try { setShoppingList(prev => prev.filter(item => item.id !== id)); await deleteDoc(doc(db, `users/${user.uid}/shopping_list`, id)); } catch (error) { console.error("Error removing item:", error); }
  };
  const handleSuggestionSubmit = async (e) => { e.preventDefault(); if (!suggestion.trim()) return; await addDoc(collection(db, "suggestions"), { userId: user.uid, userName: userData?.displayName, text: suggestion, createdAt: serverTimestamp() }); setSuggestion(""); showToast("Təklifiniz göndərildi!"); };
  const handleJoinGroupDeal = async (dealId, currentParticipants, targetParticipants) => {
    if (!user) return;
    if (userData?.joinedDeals?.includes(dealId)) return; 
    if (currentParticipants >= targetParticipants) { showToast("Bu qrup artıq dolub!"); return; }
    try { const batch = writeBatch(db); batch.update(doc(db, 'group_deals', dealId), { participants: increment(1) }); batch.update(doc(db, 'users', user.uid), { joinedDeals: arrayUnion(dealId) }); await batch.commit(); showToast("Siz qrupa uğurla qoşuldunuz!"); } catch (err) { console.error(err); showToast("Xəta baş verdi: " + err.message); }
  };
  const handleShare = (dealId) => {
    const link = `https://oba-birlik-a8c99.web.app/deal/${dealId}`;
    if (navigator.share) { navigator.share({ title: 'OBA Birlik', url: link }).catch(err => console.log('Error sharing', err)); } else { const textArea = document.createElement("textarea"); textArea.value = link; document.body.appendChild(textArea); textArea.select(); try { document.execCommand('copy'); showToast("Link kopyalandı!"); } catch (err) { showToast("Link: " + link); } document.body.removeChild(textArea); }
  };
  const handleCopyCode = () => { const code = userData?.referralCode; if (!code) return; navigator.clipboard.writeText(code).then(() => { showToast("Referral kodu kopyalandı!"); }).catch(() => showToast("Kopyalama xətası")); }
  
  // --- HANDLE DEEP LINK DEAL CLICK ---
  const handleDealClick = (dealId) => {
    setDeepLinkDealId(dealId);
    setActiveTab('single-deal');
    window.history.pushState({}, '', `/deal/${dealId}`);
  };

  const handleBackFromDeal = () => {
    setActiveTab('birlik');
    window.history.pushState({}, '', '/');
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-10 h-10 text-[#247f39] animate-spin" /></div>;
  if (!user) return <AuthScreen email={email} setEmail={setEmail} password={password} setPassword={setPassword} firstName={firstName} setFirstName={setFirstName} lastName={lastName} setLastName={setLastName} referralCodeInput={referralCodeInput} setReferralCodeInput={setReferralCodeInput} isRegistering={isRegistering} setIsRegistering={setIsRegistering} authError={authError} handleAuth={handleAuth} />;
  if (!user.emailVerified) return <VerificationScreen user={user} checkVerification={checkVerification} handleLogout={handleLogout} />;

  return (
    <div className="font-sans bg-white min-h-screen text-[#343a40] max-w-md mx-auto shadow-2xl overflow-hidden relative">
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
      {showConfetti && <div className="absolute inset-0 pointer-events-none z-[300] flex items-center justify-center"><div className="text-center animate-bounce bg-black/80 text-white px-6 py-3 rounded-full">🎉 Link Kopyalandı!</div></div>}
      {showTutorial && <TutorialModal setShowTutorial={setShowTutorial} />}
      {showShoppingList && <ShoppingListModal shoppingList={shoppingList} removeFromShoppingList={removeFromShoppingList} setShowShoppingList={setShowShoppingList} currentStore={currentStore} />}
      {showNotifications && <NotificationsModal filteredFlashSales={filteredFlashSales} setActiveTab={setActiveTab} setShowNotifications={setShowNotifications} currentStore={currentStore} />}
      {showPointsModal && <PointsModal userPoints={userData?.points || 0} setShowPointsModal={setShowPointsModal} />}

      <header className="bg-[#247f39] text-white p-4 pb-6 rounded-b-3xl shadow-lg relative z-10 transition-all duration-300">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2"><div className="font-bold text-2xl tracking-tighter">OBA <span className="text-[#f1c40f]">BİRLİK</span></div></div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowShoppingList(true)} className="relative bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"><ClipboardList className="w-6 h-6" />{shoppingList.length > 0 && <span className="absolute -top-1 -right-1 bg-[#f1c40f] text-[#343a40] text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">{shoppingList.length}</span>}</button>
            <button onClick={() => { setShowNotifications(true); setNotificationCount(0); }} className="relative"><Bell className="w-6 h-6" />{notificationCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-xs w-4 h-4 flex items-center justify-center rounded-full">{notificationCount}</span>}</button>
          </div>
        </div>
        <div className="flex justify-between items-end">
          <div onClick={() => setActiveTab('stores')} className="cursor-pointer">
            <p className="text-xs opacity-80 mb-1">Cari Mağaza:</p>
            <div className="flex items-center gap-1 font-medium text-sm bg-white/10 px-3 py-1 rounded-full hover:bg-white/20 transition-colors"><MapPin className="w-3 h-3" /> {currentStore ? currentStore.name.replace('Filial ', '') : "Seç"} <ChevronRight className="w-3 h-3 opacity-70" /></div>
          </div>
          <button onClick={() => setShowPointsModal(true)} className={`bg-[#f1c40f] text-[#343a40] px-3 py-1 rounded-lg font-bold text-sm flex items-center gap-1 transition-transform active:scale-95 ${lastWin ? 'scale-110' : ''}`}><Trophy className="w-3 h-3" /> {userData?.points || 0} xal {lastWin && <span className="absolute -top-8 right-0 bg-white text-[#247f39] px-2 py-1 rounded shadow-md text-xs font-bold animate-bounce whitespace-nowrap">{lastWin}</span>}</button>
        </div>
        {subscribedStores.length > 1 && <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide pb-1">{subscribedStores.map(s => (<button key={s.id} onClick={() => setCurrentStore(s)} className={`text-[10px] px-2 py-1 rounded-full whitespace-nowrap ${currentStore?.code === s.code ? 'bg-white text-[#247f39] font-bold' : 'bg-white/20 text-white'}`}>{s.name}</button>))}</div>}
      </header>
      
      <main className="bg-gray-50 min-h-screen rounded-t-3xl -mt-4 relative z-0 pt-6">
        {activeTab === 'home' && <HomeScreen setShowTutorial={setShowTutorial} setActiveTab={setActiveTab} filteredFlashSales={filteredFlashSales} generalCampaigns={generalCampaigns} filteredGroupDeals={filteredGroupDeals} addToShoppingList={addToShoppingList} currentStore={currentStore} onDealClick={handleDealClick} />}
        {activeTab === 'stores' && <StoresManagement subscribedStores={subscribedStores} handleAddStore={handleAddStore} handleRemoveStore={handleRemoveStore} newStoreCode={newStoreCode} setNewStoreCode={setNewStoreCode} setToast={showToast} />}
        {activeTab === 'birlik' && <GroupBuyScreen groupDeals={filteredGroupDeals} handleShare={handleShare} handleSuggestionSubmit={handleSuggestionSubmit} suggestion={suggestion} setSuggestion={setSuggestion} suggestionSent={suggestionSent} handleJoinGroupDeal={handleJoinGroupDeal} userData={userData} currentStore={currentStore} onDealClick={handleDealClick} />}
        {activeTab === 'single-deal' && <SingleDealScreen dealId={deepLinkDealId} handleJoinGroupDeal={handleJoinGroupDeal} handleShare={handleShare} userData={userData} onBack={handleBackFromDeal} subscribedStores={subscribedStores} />}
        {activeTab === 'games' && <GamesScreen addPoints={handleGameReward} userData={userData} checkGameEligibility={checkGameEligibility} setToast={showToast} />}
        {activeTab === 'profil' && <ProfileScreen userData={userData} seedDatabase={seedDatabase} handleLogout={handleLogout} handleCopyCode={handleCopyCode} setShowPointsModal={setShowPointsModal} />}
        {activeTab === 'flash-deals' && <AllFlashDealsScreen setActiveTab={setActiveTab} filteredFlashSales={filteredFlashSales} addToShoppingList={addToShoppingList} currentStore={currentStore} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-6 flex justify-between items-center z-50 pb-safe">
        <button onClick={() => { setActiveTab('home'); window.history.pushState({}, '', '/'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-[#247f39]' : 'text-gray-400'}`}><div className={`p-1 rounded-full ${activeTab === 'home' ? 'bg-[#9386e6]/10 text-[#9386e6]' : ''}`}><Home className="w-6 h-6" /></div><span className="text-[10px] font-medium">Ana Səhifə</span></button>
        <button onClick={() => { setActiveTab('birlik'); window.history.pushState({}, '', '/'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'birlik' ? 'text-[#247f39]' : 'text-gray-400'}`}><div className={`p-1 rounded-full ${activeTab === 'birlik' ? 'bg-[#9386e6]/10 text-[#9386e6]' : ''}`}><Users className="w-6 h-6" /></div><span className="text-[10px] font-medium">Birlik</span></button>
        <div className="relative -top-5"><button onClick={() => { setActiveTab('games'); window.history.pushState({}, '', '/'); }} className={`flex flex-col items-center justify-center w-14 h-14 rounded-full shadow-lg border-4 border-gray-50 transition-transform ${activeTab === 'games' ? 'bg-[#f1c40f] text-[#343a40] scale-110' : 'bg-[#247f39] text-white'}`}><Gamepad2 className="w-6 h-6" /></button></div>
        {/* Fixed: Endirimlər button works correctly */}
        <button onClick={() => { setActiveTab('flash-deals'); window.history.pushState({}, '', '/'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'flash-deals' ? 'text-[#247f39]' : 'text-gray-400'}`}><div className={`p-1 rounded-full ${activeTab === 'flash-deals' ? 'bg-[#9386e6]/10 text-[#9386e6]' : ''}`}><Zap className="w-6 h-6" /></div><span className="text-[10px] font-medium">Endirimlər</span></button>
        <button onClick={() => { setActiveTab('profil'); window.history.pushState({}, '', '/'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'profil' ? 'text-[#247f39]' : 'text-gray-400'}`}><div className={`p-1 rounded-full ${activeTab === 'profil' ? 'bg-[#9386e6]/10 text-[#9386e6]' : ''}`}><User className="w-6 h-6" /></div><span className="text-[10px] font-medium">Profil</span></button>
      </nav>
    </div>
  );
};

export default ObaApp;