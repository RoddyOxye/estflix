import { getActiveProfile } from "./authService.js";
import { loadDb, saveDb } from "./storageService.js";

export function getCategoryName(categoryId, categories) {
  const category = categories.find((entry) => entry.id === categoryId);
  return category ? category.name : "Unknown";
}

export function listFilteredContents({ type, categoryId, query }) {
  const db = loadDb();
  let list = [...db.contents];

  if (type === "movie" || type === "series") {
    list = list.filter((content) => content.type === type);
  }

  if (categoryId) {
    const parsedCategory = Number(categoryId);
    if (!Number.isNaN(parsedCategory)) {
      list = list.filter((content) => content.categoryId === parsedCategory);
    }
  }

  const normalizedQuery = String(query || "").trim().toLowerCase();
  if (normalizedQuery) {
    list = list.filter((content) => content.title.toLowerCase().includes(normalizedQuery));
  }

  return { contents: list, categories: db.categories };
}

export function getFeaturedContent(contents) {
  if (contents.length === 0) return null;
  return [...contents].sort((a, b) => b.rating - a.rating)[0];
}

export function getPopular(contents) {
  return [...contents].sort((a, b) => b.rating - a.rating).slice(0, 8);
}

export function getContentById(id) {
  const db = loadDb();
  const contentId = Number(id);
  return {
    content: db.contents.find((item) => item.id === contentId) || null,
    categories: db.categories,
    allContents: db.contents,
    history: db.history
  };
}

export function isFavorite(contentId) {
  const profile = getActiveProfile();
  if (!profile) return false;
  const db = loadDb();
  return db.favorites.some((item) => item.profileId === profile.id && item.contentId === contentId);
}

export function toggleFavorite(contentId) {
  const profile = getActiveProfile();
  if (!profile) return { ok: false, message: "No active profile" };

  const db = loadDb();
  const existing = db.favorites.find((item) => item.profileId === profile.id && item.contentId === contentId);
  if (existing) {
    db.favorites = db.favorites.filter((item) => !(item.profileId === profile.id && item.contentId === contentId));
    saveDb(db);
    return { ok: true, favorite: false, message: "Removed from favorites" };
  }

  db.favorites.push({ profileId: profile.id, contentId });
  saveDb(db);
  return { ok: true, favorite: true, message: "Added to favorites" };
}

export function markWatched(contentId) {
  const profile = getActiveProfile();
  if (!profile) return { ok: false, message: "No active profile" };

  const db = loadDb();
  const existing = db.history.find((item) => item.profileId === profile.id && item.contentId === contentId);
  if (existing) {
    existing.times += 1;
    existing.watchedAt = new Date().toISOString();
  } else {
    db.history.push({ profileId: profile.id, contentId, watchedAt: new Date().toISOString(), times: 1 });
  }
  saveDb(db);
  return { ok: true, message: "Watch history updated" };
}

export function getRecommendations(content, allContents) {
  const profile = getActiveProfile();
  if (!profile || !content) return [];

  const db = loadDb();
  const profileHistory = db.history.filter((item) => item.profileId === profile.id);
  const watchedCategoryScore = new Map();

  for (const item of profileHistory) {
    const watchedContent = db.contents.find((entry) => entry.id === item.contentId);
    if (!watchedContent) continue;
    const previous = watchedCategoryScore.get(watchedContent.categoryId) || 0;
    watchedCategoryScore.set(watchedContent.categoryId, previous + item.times);
  }

  const scored = allContents
    .filter((entry) => entry.id !== content.id)
    .map((entry) => {
      let score = entry.rating;
      if (entry.categoryId === content.categoryId) score += 3;
      score += watchedCategoryScore.get(entry.categoryId) || 0;
      return { entry, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.entry);

  return scored;
}
