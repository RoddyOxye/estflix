import { loadDb, nextId, saveDb } from "./storageService.js";

function normalize(text) {
  return String(text || "").trim();
}

export function listAdminData() {
  const db = loadDb();
  return { categories: db.categories, contents: db.contents };
}

export function createCategory(name) {
  const db = loadDb();
  const normalizedName = normalize(name);
  if (!normalizedName) return { ok: false, message: "Category name is required" };
  if (db.categories.some((category) => category.name.toLowerCase() === normalizedName.toLowerCase())) {
    return { ok: false, message: "Category name must be unique" };
  }
  db.categories.push({ id: nextId(db, "category"), name: normalizedName });
  saveDb(db);
  return { ok: true, message: "Category created" };
}

export function deleteCategory(categoryId) {
  const db = loadDb();
  const id = Number(categoryId);
  if (db.contents.some((content) => content.categoryId === id)) {
    return { ok: false, message: "Cannot delete category with associated content" };
  }
  db.categories = db.categories.filter((category) => category.id !== id);
  saveDb(db);
  return { ok: true, message: "Category deleted" };
}

export function createOrUpdateContent(payload) {
  const db = loadDb();
  const title = normalize(payload.title);
  const description = normalize(payload.description);
  const type = payload.type === "series" ? "series" : "movie";
  const categoryId = Number(payload.categoryId);
  const year = Number(payload.year);
  const rating = Number(payload.rating);
  const editId = payload.id ? Number(payload.id) : null;

  if (!title || !description || Number.isNaN(categoryId) || Number.isNaN(year) || Number.isNaN(rating)) {
    return { ok: false, message: "All content fields are required" };
  }
  if (rating < 0 || rating > 5) {
    return { ok: false, message: "Rating must be between 0 and 5" };
  }
  if (!db.categories.some((category) => category.id === categoryId)) {
    return { ok: false, message: "Invalid category" };
  }

  const duplicate = db.contents.find(
    (item) => item.title.toLowerCase() === title.toLowerCase() && (editId === null || item.id !== editId)
  );
  if (duplicate) {
    return { ok: false, message: "Content title must be unique" };
  }

  if (editId !== null) {
    const found = db.contents.find((item) => item.id === editId);
    if (!found) return { ok: false, message: "Content not found" };
    found.title = title;
    found.description = description;
    found.type = type;
    found.categoryId = categoryId;
    found.year = year;
    found.rating = rating;
    saveDb(db);
    return { ok: true, message: "Content updated" };
  }

  db.contents.push({
    id: nextId(db, "content"),
    title,
    description,
    type,
    categoryId,
    year,
    rating
  });
  saveDb(db);
  return { ok: true, message: "Content created" };
}

export function deleteContent(contentId) {
  const db = loadDb();
  const id = Number(contentId);
  db.contents = db.contents.filter((item) => item.id !== id);
  db.favorites = db.favorites.filter((item) => item.contentId !== id);
  db.history = db.history.filter((item) => item.contentId !== id);
  saveDb(db);
  return { ok: true, message: "Content deleted" };
}
