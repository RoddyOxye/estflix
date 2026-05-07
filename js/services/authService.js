import { clearSession, loadDb, nextId, readSession, saveDb, writeSession } from "./storageService.js";
import { ensureSeedData, passwordHash } from "./seedService.js";

export function bootstrapData() {
  ensureSeedData();
}

export function getSession() {
  return readSession();
}

export function getCurrentUser() {
  const session = getSession();
  if (!session?.userId) return null;
  const db = loadDb();
  return db.users.find((user) => user.id === session.userId) || null;
}

export function getActiveProfile() {
  const session = getSession();
  if (!session?.activeProfileId) return null;
  const db = loadDb();
  return db.profiles.find((profile) => profile.id === session.activeProfileId) || null;
}

export function requireUser() {
  const session = getSession();
  if (!session?.userId) {
    window.location.href = "login.html";
    return null;
  }
  return session;
}

export function requireActiveProfile() {
  const session = requireUser();
  if (!session) return null;
  if (!session.activeProfileId) {
    window.location.href = "profiles.html";
    return null;
  }
  return session;
}

export function register(email, password) {
  const db = loadDb();
  const normalized = String(email).trim().toLowerCase();
  if (!normalized || !password) {
    return { ok: false, message: "Email and password are required" };
  }
  if (db.users.find((user) => user.email === normalized)) {
    return { ok: false, message: "Email already exists" };
  }

  const userId = nextId(db, "user");
  db.users.push({ id: userId, email: normalized, passwordHash: passwordHash(password) });
  db.profiles.push({ id: nextId(db, "profile"), userId, name: "Main", role: "USER" });
  saveDb(db);
  return { ok: true, message: "Registered. You can now login" };
}

export function login(email, password, rememberMe) {
  const db = loadDb();
  const normalized = String(email).trim().toLowerCase();
  const user = db.users.find((entry) => entry.email === normalized);
  if (!user || user.passwordHash !== passwordHash(password)) {
    return { ok: false, message: "Invalid credentials" };
  }

  const session = { userId: user.id, activeProfileId: null };
  writeSession(session, Boolean(rememberMe));
  return { ok: true, message: "Login successful" };
}

export function logout() {
  clearSession();
}

export function setActiveProfile(profileId) {
  const session = getSession();
  if (!session?.userId) return;
  const next = { userId: session.userId, activeProfileId: profileId };
  writeSession(next, Boolean(session.rememberMe));
}

export function redirectIfAlreadyAuthenticated() {
  bootstrapData();
  const session = getSession();
  if (!session?.userId) return;
  if (session.activeProfileId) {
    window.location.href = "home.html";
    return;
  }
  window.location.href = "profiles.html";
}
