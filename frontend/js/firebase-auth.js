import { loadFirebaseConfig } from "./firebase-config.js";

let firebaseState = null;

export async function initFirebase() {
  if (firebaseState) return firebaseState;
  const config = await loadFirebaseConfig();
  if (!config.configured) {
    firebaseState = { configured: false };
    return firebaseState;
  }

  const [{ initializeApp, getApps, getApp }, authModule, firestoreModule, storageModule] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"),
    import("https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js"),
  ]);
  const app = getApps().length ? getApp() : initializeApp({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
    appId: config.appId,
  });
  firebaseState = {
    configured: true,
    app,
    auth: authModule.getAuth(app),
    db: firestoreModule.getFirestore(app),
    storage: storageModule.getStorage(app),
    authModule,
    firestoreModule,
    storageModule,
  };
  return firebaseState;
}
