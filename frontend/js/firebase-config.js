export async function loadFirebaseConfig() {
  const response = await fetch("/api/firebase-config");
  if (!response.ok) throw new Error("Could not load Firebase configuration");
  return response.json();
}
