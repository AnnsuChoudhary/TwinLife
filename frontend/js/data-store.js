import { initFirebase } from "./firebase-auth.js";
import { getUid } from "./auth.js";
import { localGet, localSet } from "./local-store.js";

export async function getProfile() {
  const uid = await getUid();
  if (!uid) return {};
  const state = await initFirebase();
  if (state.configured) {
    const snap = await state.firestoreModule.getDoc(state.firestoreModule.doc(state.db, "users", uid));
    return snap.exists() ? (snap.data().profile || {}) : {};
  }
  return localGet("profile:" + uid, {});
}

export async function saveProfile(profile) {
  const uid = await getUid();
  if (!uid) throw new Error("You must be signed in.");
  const state = await initFirebase();
  if (state.configured) {
    await state.firestoreModule.setDoc(
      state.firestoreModule.doc(state.db, "users", uid),
      { profile: { ...profile, updatedAt: new Date().toISOString() } },
      { merge: true },
    );
  } else {
    localSet("profile:" + uid, profile);
  }
}

export async function listCollection(collectionName) {
  const uid = await getUid();
  if (!uid) return [];
  const state = await initFirebase();
  if (state.configured) {
    const snapshot = await state.firestoreModule.getDocs(
      state.firestoreModule.collection(state.db, "users", uid, collectionName),
    );
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }
  return localGet(collectionName + ":" + uid, []);
}

export async function addCollectionItem(collectionName, item) {
  const uid = await getUid();
  if (!uid) throw new Error("You must be signed in.");
  const state = await initFirebase();
  const record = { ...item, id: item.id || crypto.randomUUID(), createdAt: new Date().toISOString() };
  if (state.configured) {
    await state.firestoreModule.setDoc(
      state.firestoreModule.doc(state.db, "users", uid, collectionName, record.id),
      record,
    );
  } else {
    const key = collectionName + ":" + uid;
    localSet(key, [record, ...localGet(key, [])]);
  }
  return record;
}

export async function deleteCollectionItem(collectionName, id) {
  const uid = await getUid();
  if (!uid) throw new Error("You must be signed in.");
  const state = await initFirebase();
  if (state.configured) {
    await state.firestoreModule.deleteDoc(
      state.firestoreModule.doc(state.db, "users", uid, collectionName, id),
    );
  } else {
    const key = collectionName + ":" + uid;
    localSet(key, localGet(key, []).filter((item) => item.id !== id));
  }
}

export async function addTimelineEntry(category, title, detail = "") {
  return addCollectionItem("timeline", { category, title, detail, date: new Date().toISOString() });
}
