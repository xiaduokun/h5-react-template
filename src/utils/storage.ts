const KEY_PREFIX = "h5app:";

function safeGet(key: string) {
  try {
    return window.localStorage.getItem(KEY_PREFIX + key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(KEY_PREFIX + key, value);
  } catch {
    return;
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(KEY_PREFIX + key);
  } catch {
    return;
  }
}

export function getToken() {
  return safeGet("token") ?? "";
}

export function setToken(token: string) {
  safeSet("token", token);
}

export function clearToken() {
  safeRemove("token");
}
