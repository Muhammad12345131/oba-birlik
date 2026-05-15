import "./index.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { Loader2 } from "lucide-react";

import { AuthScreen } from "./features/auth/AuthScreen";
import { VerificationScreen } from "./features/auth/VerificationScreen";
import { AllFlashDealsScreen } from "./features/deals/AllFlashDealsScreen";
import { GroupBuyScreen } from "./features/deals/GroupBuyScreen";
import { SingleDealScreen } from "./features/deals/SingleDealScreen";
import { GamesScreen } from "./features/games/GamesScreen";
import { HomeScreen } from "./features/home/HomeScreen";
import { ProfileScreen } from "./features/profile/ProfileScreen";
import { StoresManagement } from "./features/stores/StoresManagement";
import { AppHeader } from "./components/layout/AppHeader";
import { BottomNav } from "./components/layout/BottomNav";
import { NotificationsModal } from "./components/modals/NotificationsModal";
import { PointsModal } from "./components/modals/PointsModal";
import { ShoppingListModal } from "./components/modals/ShoppingListModal";
import { TutorialModal } from "./components/modals/TutorialModal";
import { Toast } from "./components/shared/Toast";
import { copyToClipboard } from "./lib/clipboard";
import { isSameCalendarDay } from "./lib/date";
import { APP_DOMAIN, auth, db } from "./lib/firebase";
import { parseDealIdFromPath } from "./lib/routes";
import { useUserAppData } from "./hooks/useUserAppData";

const ObaApp = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const {
    userData,
    shoppingList,
    subscribedStores,
    localFlashSales,
    groupDeals,
    generalCampaigns
  } = useUserAppData(user);
  const [currentStore, setCurrentStore] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const [lastWin, setLastWin] = useState(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [newStoreCode, setNewStoreCode] = useState("");
  const [notificationCount, setNotificationCount] = useState(0);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [referralCodeInput, setReferralCodeInput] = useState("");

  const [deepLinkDealId, setDeepLinkDealId] = useState(null);

  const showToast = useCallback((msg) => setToastMessage(msg), []);

  // Keep shared deal links and browser back/forward in sync with app navigation.
  useEffect(() => {
    const sync = () => {
      const id = parseDealIdFromPath(window.location.pathname);
      if (id) {
        setDeepLinkDealId(id);
        setActiveTab('single-deal');
      } else if (activeTab === 'single-deal') {
        // back-navigated away from a deal
        setActiveTab('birlik');
        setDeepLinkDealId(null);
      }
    };

    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [activeTab, user]);

  // Subscribe once to Firebase auth and reject anonymous sessions.
  useEffect(() => {
    if (!auth) { setAuthLoading(false); return; }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.isAnonymous) {
        signOut(auth);
      } else {
        setUser(currentUser);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Keep the selected store valid as subscriptions change.
  useEffect(() => {
    if (subscribedStores.length === 0) {
      if (currentStore !== null) setCurrentStore(null);
      return;
    }
    const stillExists = currentStore && subscribedStores.some(s => s.id === currentStore.id);
    if (!stillExists) setCurrentStore(subscribedStores[0]);
  }, [subscribedStores, currentStore]);

  const filteredFlashSales = useMemo(
    () => localFlashSales.filter((item) => currentStore && item.storeCode === currentStore.code),
    [localFlashSales, currentStore]
  );
  const filteredGroupDeals = useMemo(
    () => groupDeals.filter((item) => currentStore && item.storeCode === currentStore.code),
    [groupDeals, currentStore]
  );

  useEffect(() => { setNotificationCount(filteredFlashSales.length); }, [filteredFlashSales]);

  // Auth handlers
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      if (isRegistering) {
        if (!firstName.trim() || !lastName.trim()) { setAuthError("Ad və Soyad mütləqdir!"); return; }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;
        await sendEmailVerification(newUser);

        // Registration owns profile creation so the snapshot listener never races it.
        const randomCode = Math.floor(100000 + Math.random() * 900000);
        const qrUrl = `${APP_DOMAIN}/user/${randomCode}`;
        const newProfile = {
          displayName: `${firstName.trim()} ${lastName.trim()}`,
          email: newUser.email,
          referralCode: `OBA${randomCode}`,
          qrCode: `${Math.floor(10000000000 + Math.random() * 90000000000)}`,
          qrUrl,
          points: 50,
          level: "Yeni Qonşu",
          games: { spin: { count: 0, lastPlayed: null }, memory: { count: 0, lastPlayed: null } },
          joinedDeals: [],
          referredBy: referralCodeInput.trim() || null,
          referralRewarded: false,
          createdAt: serverTimestamp()
        };
        await setDoc(doc(db, "users", newUser.uid), newProfile);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setAuthError((err.message || "Auth error").replace("Firebase: ", ""));
    }
  };

const handlePasswordReset = async () => {
  setResetMessage("");
  setResetError("");
  setAuthError("");

  if (!email.trim()) {
    setResetError("Zəhmət olmasa əvvəlcə email ünvanınızı daxil edin.");
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email.trim());
    setResetMessage("Şifrə yeniləmə linki email ünvanınıza göndərildi.");
  } catch (err) {
    console.error("Password reset error:", err);

    if (err.code === "auth/invalid-email") {
      setResetError("Email ünvanı düzgün deyil.");
    } else if (err.code === "auth/user-not-found") {
      setResetError("Bu email ilə hesab tapılmadı.");
    } else {
      setResetError("Şifrə yeniləmə linki göndərilə bilmədi. Yenidən cəhd edin.");
    }
  }
};

  const handleLogout = () => signOut(auth);

  // Reload the Firebase user instance so emailVerified is current.
  const checkVerification = async () => {
    if (!user) return;
    try {
      await reload(user);
      // auth.currentUser is the same instance with refreshed flags; bump state to re-render
      if (auth.currentUser?.emailVerified) {
        showToast("Təşəkkürlər! Hesabınız təsdiqləndi.");
        setUser(auth.currentUser);

        // Pay referral rewards only after the new account verifies email.
        try {
          const meRef = doc(db, "users", auth.currentUser.uid);
          const meSnap = await getDoc(meRef);
          const me = meSnap.data();
          if (me && me.referredBy && !me.referralRewarded) {
            const q = query(collection(db, "users"), where("referralCode", "==", me.referredBy));
            const qs = await getDocs(q);
            if (!qs.empty) {
              const referrerRef = qs.docs[0].ref;
              const batch = writeBatch(db);
              batch.update(referrerRef, { points: increment(100) });
              batch.update(meRef, { referralRewarded: true, points: increment(100) });
              await batch.commit();
              showToast("Referral bonusu tətbiq edildi! Hər ikinizə 100 xal.");
            } else {
              await updateDoc(meRef, { referralRewarded: true });
            }
          }
        } catch (e) {
          console.error("Referral grant failed:", e);
        }
      } else {
        showToast("Hələ təsdiqlənməyib. Emailinizi yoxlayın.");
      }
    } catch (err) {
      console.error(err);
      showToast("Yoxlama xətası baş verdi.");
    }
  };

  // Game rewards
  const checkGameEligibility = (gameType) => {
    if (!userData || !userData.games || !userData.games[gameType]) return true;
    const gameData = userData.games[gameType];
    if (!gameData.lastPlayed) return true;
    const lastPlayedDate = gameData.lastPlayed.toDate ? gameData.lastPlayed.toDate() : new Date();
    const today = new Date();
    if (isSameCalendarDay(lastPlayedDate, today) && (gameData.count || 0) >= 3) return false;
    return true;
  };

  const handleGameReward = async (gameType, amount) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    const today = new Date();
    const gameData = userData?.games?.[gameType];
    const lastPlayedDate = gameData?.lastPlayed?.toDate ? gameData.lastPlayed.toDate() : null;
    let isNewDay = true;
    if (lastPlayedDate) {
      isNewDay = !isSameCalendarDay(lastPlayedDate, today);
    }
    const newCount = isNewDay ? 1 : increment(1);
    setLastWin(`+${amount}`);
    setTimeout(() => setLastWin(null), 3000);
    try {
      await updateDoc(userRef, {
        points: increment(amount),
        [`games.${gameType}.lastPlayed`]: serverTimestamp(),
        [`games.${gameType}.count`]: newCount
      });
    } catch (err) {
      console.error("Reward failed:", err);
      showToast("Mükafat yazıla bilmədi.");
    }
  };

  // Demo data seeding
  const seedDatabase = async (auto = false) => {
    if (!db) return;
    if (!auto && !window.confirm("Baza sıfırlanıb yenidən doldurulsun? (Köhnə məlumatlar silinəcək)")) return;
    try {
      const batch = writeBatch(db);
      const collections = ['general_campaigns', 'flash_deals', 'group_deals', 'stores'];
      for (const col of collections) {
        const snap = await getDocs(collection(db, col));
        snap.forEach(d => batch.delete(d.ref));
      }
      const campaigns = [
        { name: "Bütün Yuyucu Tozlar", discount: "-20%", image: "🧼", description: "Persil, Ariel və OBA brendli bütün tozlara şamil olunur." },
        { name: "Şirniyyat Festivalı", discount: "3 al 2 ödə", image: "🍪", description: "Seçilmiş 50+ növ şirniyyatda keçərlidir." }
      ];
      campaigns.forEach(c => batch.set(doc(collection(db, 'general_campaigns')), c));

      const stores = [
        { code: "YAS01", name: "Filial Yasamal 1" },
        { code: "YAS02", name: "Filial Yasamal 2" },
        { code: "ECEMI1", name: "Filial M. Əcəmi" },
        { code: "AHMEDLI1", name: "Filial Əhmədli" }
      ];
      stores.forEach(s => batch.set(doc(collection(db, 'stores')), s));

      const flashYAS01 = [
        { name: "Təndir Çörəyi", price: 0.55, oldPrice: 0.70, timeLeft: "35 dəq", stock: 5, image: "🥖", storeCode: "YAS01", store: "Filial Yasamal 1" },
        { name: "Cola 1L", price: 1.60, oldPrice: 2.00, timeLeft: "10 dəq", stock: 20, image: "🥤", storeCode: "YAS01", store: "Filial Yasamal 1" },
        { name: "Kənd Qatığı", price: 2.10, oldPrice: 2.60, timeLeft: "45 dəq", stock: 2, image: "🥣", storeCode: "YAS01", store: "Filial Yasamal 1" }
      ];
      const flashAHMEDLI1 = [
        { name: "Kənd Yumurtası (10)", price: 2.20, oldPrice: 2.80, timeLeft: "1 saat", stock: 100, image: "🥚", storeCode: "AHMEDLI1", store: "Filial Əhmədli" },
        { name: "Banan (kq)", price: 2.80, oldPrice: 3.50, timeLeft: "2 saat", stock: 10, image: "🍌", storeCode: "AHMEDLI1", store: "Filial Əhmədli" }
      ];
      [...flashYAS01, ...flashAHMEDLI1].forEach(f => batch.set(doc(collection(db, 'flash_deals')), f));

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
    } catch (err) {
      console.error(err);
      if (!auto) showToast("Xəta: " + err.message);
    }
  };

  // Store handlers
  const handleAddStore = async () => {
    if (!user || !newStoreCode.trim()) return;
    if (subscribedStores.length >= 3) { showToast("Maksimum 3 mağaza abunə ola bilərsiniz!"); return; }
    const code = newStoreCode.trim().toUpperCase();
    if (subscribedStores.find(s => s.code === code)) { showToast("Bu mağaza artıq var!"); return; }
    try {
      const q = query(collection(db, "stores"), where("code", "==", code));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) { showToast("Bu kodla mağaza tapılmadı! (Məs: YAS01, AHMEDLI1)"); return; }
      const storeData = querySnapshot.docs[0].data();
      await addDoc(collection(db, `users/${user.uid}/stores`), { ...storeData, active: true, addedAt: serverTimestamp() });
      setNewStoreCode("");
      showToast(`${storeData.name} əlavə olundu!`);
    } catch (err) {
      console.error(err);
      showToast("Mağaza əlavə edilə bilmədi.");
    }
  };

  const handleRemoveStore = async (id) => {
    try {
      await deleteDoc(doc(db, `users/${user.uid}/stores`, id));
    } catch (err) {
      console.error(err);
      showToast("Silinmə xətası.");
    }
  };

  // Shopping list handlers
  const addToShoppingList = async (item) => {
    if (!user) return;
    const dupe = shoppingList.find(i => i.name === item.name && i.storeCode === item.storeCode);
    if (dupe) { showToast("Siyahıda var."); return; }
    try {
      await addDoc(collection(db, `users/${user.uid}/shopping_list`), {
        ...item,
        store: item.store || currentStore?.name || null
      });
      showToast("Məhsul siyahıya əlavə olundu");
    } catch (err) {
      console.error(err);
      showToast("Əlavə edilə bilmədi.");
    }
  };

  const removeFromShoppingList = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/shopping_list`, id));
    } catch (error) {
      console.error("Error removing item:", error);
      showToast("Silinmə xətası.");
    }
  };

  const handleSuggestionSubmit = async (e) => {
    e.preventDefault();
    if (!suggestion.trim()) return;
    try {
      await addDoc(collection(db, "suggestions"), {
        userId: user.uid,
        userName: userData?.displayName || null,
        text: suggestion.trim(),
        createdAt: serverTimestamp()
      });
      setSuggestion("");
      showToast("Təklifiniz göndərildi!");
    } catch (err) {
      console.error(err);
      showToast("Göndərmə xətası.");
    }
  };

  // Join updates must stay atomic so double-clicks cannot double-increment.
  const handleJoinGroupDeal = async (dealId) => {
    if (!user) return;
    if (userData?.joinedDeals?.includes(dealId)) return;
    try {
      await runTransaction(db, async (tx) => {
        const dealRef = doc(db, 'group_deals', dealId);
        const userRef = doc(db, 'users', user.uid);
        const dealSnap = await tx.get(dealRef);
        const userSnap = await tx.get(userRef);
        if (!dealSnap.exists()) throw new Error("Təklif mövcud deyil.");
        const dealData = dealSnap.data();
        const userJoined = userSnap.data()?.joinedDeals || [];
        if (userJoined.includes(dealId)) return; // already joined; no-op
        if ((dealData.participants || 0) >= (dealData.targetParticipants || 0)) {
          throw new Error("Bu qrup artıq dolub!");
        }
        tx.update(dealRef, { participants: increment(1) });
        tx.update(userRef, { joinedDeals: arrayUnion(dealId) });
      });
      showToast("Siz qrupa uğurla qoşuldunuz!");
    } catch (err) {
      console.error(err);
      showToast(err.message || "Xəta baş verdi.");
    }
  };

  const handleShare = async (dealId) => {
    const link = `${APP_DOMAIN}/deal/${dealId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'OBA Birlik', url: link });
        return;
      } catch {
        // fall through to copy
      }
    }
    const ok = await copyToClipboard(link);
    showToast(ok ? "Link kopyalandı!" : `Link: ${link}`);
  };

  const handleCopyCode = async () => {
    const code = userData?.referralCode;
    if (!code) return;
    const ok = await copyToClipboard(code);
    showToast(ok ? "Referral kodu kopyalandı!" : "Kopyalama xətası");
  };

  // Navigation
  const handleDealClick = (dealId) => {
    setDeepLinkDealId(dealId);
    setActiveTab('single-deal');
    window.history.pushState({}, '', `/deal/${dealId}`);
  };

  const handleBackFromDeal = () => {
    setActiveTab('birlik');
    setDeepLinkDealId(null);
    window.history.pushState({}, '', '/');
  };

  const navigateTab = (tab) => {
    setActiveTab(tab);
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  };

  // Render
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 text-[#247f39] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        firstName={firstName} setFirstName={setFirstName}
        lastName={lastName} setLastName={setLastName}
        referralCodeInput={referralCodeInput} setReferralCodeInput={setReferralCodeInput}
        isRegistering={isRegistering} setIsRegistering={setIsRegistering}
        authError={authError}
        resetMessage={resetMessage}
        resetError={resetError}
        handleAuth={handleAuth}
        handlePasswordReset={handlePasswordReset}
/>
    );
  }

  if (!user.emailVerified) {
    return <VerificationScreen user={user} checkVerification={checkVerification} handleLogout={handleLogout} />;
  }

  return (
    <div className="font-sans bg-white min-h-screen text-[#343a40] max-w-md mx-auto shadow-2xl overflow-hidden relative">
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
      {showTutorial && <TutorialModal setShowTutorial={setShowTutorial} />}
      {showShoppingList && <ShoppingListModal shoppingList={shoppingList} removeFromShoppingList={removeFromShoppingList} setShowShoppingList={setShowShoppingList} />}
      {showNotifications && <NotificationsModal filteredFlashSales={filteredFlashSales} setActiveTab={navigateTab} setShowNotifications={setShowNotifications} currentStore={currentStore} />}
      {showPointsModal && <PointsModal userPoints={userData?.points || 0} setShowPointsModal={setShowPointsModal} />}

      <AppHeader
        currentStore={currentStore}
        lastWin={lastWin}
        notificationCount={notificationCount}
        points={userData?.points || 0}
        shoppingListCount={shoppingList.length}
        subscribedStores={subscribedStores}
        onOpenNotifications={() => { setShowNotifications(true); setNotificationCount(0); }}
        onOpenPoints={() => setShowPointsModal(true)}
        onOpenShoppingList={() => setShowShoppingList(true)}
        onSelectStore={setCurrentStore}
        onNavigateStores={() => navigateTab('stores')}
      />

      <main className="bg-gray-50 min-h-screen rounded-t-3xl -mt-4 relative z-0 pt-6">
        {activeTab === 'home' && (
          <HomeScreen
            setShowTutorial={setShowTutorial}
            setActiveTab={navigateTab}
            filteredFlashSales={filteredFlashSales}
            generalCampaigns={generalCampaigns}
            filteredGroupDeals={filteredGroupDeals}
            currentStore={currentStore}
            onDealClick={handleDealClick}
          />
        )}
        {activeTab === 'stores' && (
          <StoresManagement
            subscribedStores={subscribedStores}
            handleAddStore={handleAddStore}
            handleRemoveStore={handleRemoveStore}
            newStoreCode={newStoreCode}
            setNewStoreCode={setNewStoreCode}
          />
        )}
        {activeTab === 'birlik' && (
          <GroupBuyScreen
            groupDeals={filteredGroupDeals}
            handleShare={handleShare}
            handleSuggestionSubmit={handleSuggestionSubmit}
            suggestion={suggestion}
            setSuggestion={setSuggestion}
            handleJoinGroupDeal={handleJoinGroupDeal}
            userData={userData}
            currentStore={currentStore}
            onDealClick={handleDealClick}
          />
        )}
        {activeTab === 'single-deal' && (
          <SingleDealScreen
            dealId={deepLinkDealId}
            handleJoinGroupDeal={handleJoinGroupDeal}
            handleShare={handleShare}
            userData={userData}
            onBack={handleBackFromDeal}
            subscribedStores={subscribedStores}
          />
        )}
        {activeTab === 'games' && (
          <GamesScreen
            addPoints={handleGameReward}
            userData={userData}
            checkGameEligibility={checkGameEligibility}
            setToast={showToast}
          />
        )}
        {activeTab === 'profil' && (
          <ProfileScreen
            userData={userData}
            seedDatabase={seedDatabase}
            handleLogout={handleLogout}
            handleCopyCode={handleCopyCode}
            setShowPointsModal={setShowPointsModal}
          />
        )}
        {activeTab === 'flash-deals' && (
          <AllFlashDealsScreen
            setActiveTab={navigateTab}
            filteredFlashSales={filteredFlashSales}
            addToShoppingList={addToShoppingList}
            currentStore={currentStore}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onNavigate={navigateTab} />
    </div>
  );
};

export default ObaApp;
