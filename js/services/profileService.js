import { getCurrentUser } from "./authService.js";
import { loadDb, nextId, saveDb } from "./storageService.js";

export function listProfilesForCurrentUser() {
  const user = getCurrentUser();
  if (!user) return [];
  const db = loadDb();
  return db.profiles.filter((profile) => profile.userId === user.id);
}

export function createProfile(name, role) {
  const user = getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized" };

  const normalizedName = String(name).trim();
  if (normalizedName.length < 2) {
    return { ok: false, message: "Profile name too short" };
  }

  const db = loadDb();
  const userProfiles = db.profiles.filter((profile) => profile.userId === user.id);
  if (userProfiles.find((profile) => profile.name.toLowerCase() === normalizedName.toLowerCase())) {
    return { ok: false, message: "Profile name already exists" };
  }

  const canCreateAdmin = user.email === "admin@estflix.test";
  const safeRole = role === "ADMIN" && canCreateAdmin ? "ADMIN" : "USER";
  db.profiles.push({ id: nextId(db, "profile"), userId: user.id, name: normalizedName, role: safeRole });
  saveDb(db);
  return { ok: true, message: "Profile created" };
}

export function deleteProfile(profileId) {
  const user = getCurrentUser();
  if (!user) return { ok: false, message: "Unauthorized" };

  const db = loadDb();
  const userProfiles = db.profiles.filter((profile) => profile.userId === user.id);
  if (userProfiles.length <= 1) {
    return { ok: false, message: "At least one profile is required" };
  }

  const profile = db.profiles.find((entry) => entry.id === profileId && entry.userId === user.id);
  if (!profile) {
    return { ok: false, message: "Profile not found" };
  }

  db.profiles = db.profiles.filter((entry) => entry.id !== profileId);
  db.favorites = db.favorites.filter((favorite) => favorite.profileId !== profileId);
  db.history = db.history.filter((item) => item.profileId !== profileId);
  if (db.session.activeProfileId === profileId) {
    db.session.activeProfileId = null;
  }
  saveDb(db);
  return { ok: true, message: "Profile deleted" };
}
