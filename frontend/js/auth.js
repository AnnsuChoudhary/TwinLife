import { initFirebase } from "./firebase-auth.js";
import { localGet, localSet, localRemove, demoUid } from "./local-store.js";
import { toast } from "./app-core.js";

export async function getSession() {
  const state = await initFirebase();
  if (state.configured) {
    return new Promise((resolve) => {
      const unsubscribe = state.authModule.onAuthStateChanged(state.auth, (user) => {
        unsubscribe?.();
        resolve(user);
      });
    });
  }
  return localGet("session", null);
}

export async function requireAuth() {
  const user = await getSession();
  if (!user) window.location.replace("/login.html");
  return user;
}

export async function redirectAuthenticated() {
  const user = await getSession();
  if (user) window.location.replace("/dashboard.html");
}

export async function signUp(name, email, password) {
  const state = await initFirebase();
  if (!state.configured) {
    const user = { uid: demoUid(), displayName: name, email, demo: true };
    localSet("session", user);
    localSet("profile:" + user.uid, { fullName: name, email });
    return user;
  }
  const credential = await state.authModule.createUserWithEmailAndPassword(state.auth, email, password);
  await state.authModule.updateProfile(credential.user, { displayName: name });
  await state.authModule.sendEmailVerification(credential.user);
  await state.firestoreModule.setDoc(
    state.firestoreModule.doc(state.db, "users", credential.user.uid),
    { profile: { fullName: name, email, createdAt: new Date().toISOString() } },
    { merge: true },
  );
  return credential.user;
}

export async function signIn(email, password, remember = true) {
  const state = await initFirebase();
  if (!state.configured) {
    const existing = localGet("session");
    const user = existing?.email === email
      ? existing
      : { uid: demoUid(), displayName: email.split("@")[0], email, demo: true };
    localSet("session", user);
    localSet("authRemember", remember);
    return user;
  }
  await state.authModule.setPersistence(
    state.auth,
    remember ? state.authModule.browserLocalPersistence : state.authModule.browserSessionPersistence,
  );
  const credential = await state.authModule.signInWithEmailAndPassword(state.auth, email, password);
  return credential.user;
}

export async function googleSignIn() {
  const state = await initFirebase();
  if (!state.configured) {
    toast("Google sign-in requires Firebase web configuration.");
    return null;
  }
  const provider = new state.authModule.GoogleAuthProvider();
  const result = await state.authModule.signInWithPopup(state.auth, provider);
  const user = result.user;
  await state.firestoreModule.setDoc(
    state.firestoreModule.doc(state.db, "users", user.uid),
    { profile: { fullName: user.displayName || "", email: user.email || "", updatedAt: new Date().toISOString() } },
    { merge: true },
  );
  return user;
}

export async function resetPassword(email) {
  const state = await initFirebase();
  if (!state.configured) throw new Error("Password reset requires Firebase configuration.");
  await state.authModule.sendPasswordResetEmail(state.auth, email);
}

export async function logout() {
  const state = await initFirebase();
  if (state.configured) await state.authModule.signOut(state.auth);
  localRemove("session");
  window.location.replace("/login.html");
}

export async function getUid() {
  const user = await getSession();
  return user?.uid || null;
}
