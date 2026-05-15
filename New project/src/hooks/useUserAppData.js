import { useEffect, useState } from "react";
import { collection, doc, onSnapshot } from "firebase/firestore";

import { db } from "../lib/firebase";
import { mapSnapshotDocs } from "../lib/firestore";

const initialData = {
  userData: null,
  shoppingList: [],
  subscribedStores: [],
  localFlashSales: [],
  groupDeals: [],
  generalCampaigns: []
};

export const useUserAppData = (user) => {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    if (!user || !db) {
      setData(initialData);
      return undefined;
    }

    const userRef = doc(db, "users", user.uid);
    const updateData = (key, value) => {
      setData((currentData) => ({ ...currentData, [key]: value }));
    };

    // Profile creation belongs to registration; this listener only reads live app data.
    const unsubUser = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) updateData("userData", docSnap.data());
    });

    const unsubStores = onSnapshot(collection(db, `users/${user.uid}/stores`), (snap) => {
      updateData("subscribedStores", mapSnapshotDocs(snap));
    });

    const unsubList = onSnapshot(collection(db, `users/${user.uid}/shopping_list`), (snap) => {
      updateData("shoppingList", mapSnapshotDocs(snap));
    });

    const unsubFlash = onSnapshot(collection(db, "flash_deals"), (snap) => {
      updateData("localFlashSales", mapSnapshotDocs(snap));
    });

    const unsubGroup = onSnapshot(collection(db, "group_deals"), (snap) => {
      updateData("groupDeals", mapSnapshotDocs(snap));
    });

    const unsubCampaigns = onSnapshot(collection(db, "general_campaigns"), (snap) => {
      updateData("generalCampaigns", mapSnapshotDocs(snap));
    });

    return () => {
      unsubUser();
      unsubStores();
      unsubList();
      unsubFlash();
      unsubGroup();
      unsubCampaigns();
    };
  }, [user]);

  return data;
};
