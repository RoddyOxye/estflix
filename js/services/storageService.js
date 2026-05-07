import { DB_KEY, SESSION_KEY } from "../models/constants.js";
import { createDefaultDb } from "../models/defaultDb.js";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeDb(db) {
  const base = createDefaultDb();
  return {
    ...base,
    ...db,
    counters: { ...base.counters, ...(db?.counters || {}) },
    session: { ...base.session, ...(db?.session || {}) },
    users: Array.isArray(db?.users) ? db.users : [],
    profiles: Array.isArray(db?.profiles) ? db.profiles : [],
    categories: Array.isArray(db?.categories) ? db.categories : [],
    contents: Array.isArray(db?.contents) ? db.contents : [],
    favorites: Array.isArray(db?.favorites) ? db.favorites : [],
    history: Array.isArray(db?.history) ? db.history : []
  };
}

export function loadDb() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return createDefaultDb();
  try {
    return normalizeDb(JSON.parse(raw));
  } catch {
    return createDefaultDb();
  }
}

export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(normalizeDb(db)));
}

export function withDb(mutator) {
  const db = loadDb();
  const draft = clone(db);
  const result = mutator(draft);
  saveDb(draft);
  return result;
}

export function getSessionStorage(rememberMe) {
  return rememberMe ? localStorage : sessionStorage;
}

export function readSession() {
  const fromSession = sessionStorage.getItem(SESSION_KEY);
  const fromLocal = localStorage.getItem(SESSION_KEY);
  const raw = fromSession || fromLocal;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeSession(session, rememberMe) {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  getSessionStorage(rememberMe).setItem(SESSION_KEY, JSON.stringify(session));
  withDb((db) => {
    db.session = { ...db.session, ...session, rememberMe };
  });
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  withDb((db) => {
    db.session = { userId: null, activeProfileId: null, rememberMe: false };
  });
}

export function nextId(db, key) {
  const value = db.counters[key] || 1;
  db.counters[key] = value + 1;
  return value;
}
