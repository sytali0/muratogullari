import { defaultState } from "../data/siteData.js";

const STORAGE_KEY = "muratogullari-site-state";
const ADMIN_KEY = "muratogullari-admin-session";
const STORAGE_VERSION = 2;

export function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadSiteState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return defaultState;
    }

    const parsed = JSON.parse(saved);
    if (parsed.__version !== STORAGE_VERSION) {
      return defaultState;
    }

    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

export function saveSiteState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, __version: STORAGE_VERSION }));
}

export function isAdminLoggedIn() {
  return window.localStorage.getItem(ADMIN_KEY) === "true";
}

export function setAdminSession(value) {
  if (value) {
    window.localStorage.setItem(ADMIN_KEY, "true");
  } else {
    window.localStorage.removeItem(ADMIN_KEY);
  }
}
