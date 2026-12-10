const PREFIX = "twinlife:";

export function localGet(path, fallback = null) {
  try {
    const value = localStorage.getItem(PREFIX + path);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function localSet(path, value) {
  localStorage.setItem(PREFIX + path, JSON.stringify(value));
}

export function localRemove(path) {
  localStorage.removeItem(PREFIX + path);
}

export function demoUid() {
  let uid = localGet("demoUid");
  if (!uid) {
    uid = "demo-" + crypto.randomUUID();
    localSet("demoUid", uid);
  }
  return uid;
}
