import { loadDb, saveDb, nextId } from "./storageService.js";

function hashPassword(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
}

export function ensureSeedData() {
  const db = loadDb();
  if (db.users.length > 0 && db.categories.length > 0 && db.contents.length > 0) {
    return;
  }

  const categories = ["Action", "Drama", "Comedy", "Sci-Fi", "Thriller", "Animation"];
  const categoryIdByName = new Map();

  db.categories = [];
  for (const categoryName of categories) {
    const categoryId = nextId(db, "category");
    db.categories.push({ id: categoryId, name: categoryName });
    categoryIdByName.set(categoryName, categoryId);
  }

  const seedContent = [
    ["The Last Horizon", "movie", "Sci-Fi", 2023, 4.9, "A crew crosses deep space to find a new home."],
    ["Shadow District", "series", "Thriller", 2021, 4.7, "A detective uncovers a city-wide conspiracy."],
    ["Weekend Plan", "movie", "Comedy", 2022, 4.2, "Friends try to fix a ruined road trip."],
    ["Iron Pulse", "movie", "Action", 2020, 4.3, "A former soldier protects a dangerous witness."],
    ["Neon Academy", "series", "Drama", 2024, 4.5, "Students compete in a futuristic elite school."],
    ["Robot Tales", "series", "Animation", 2019, 4.1, "Small robots solve everyday problems."],
    ["Breakwater", "movie", "Thriller", 2018, 3.9, "A storm reveals secrets in a coastal town."],
    ["City of Sparks", "series", "Sci-Fi", 2020, 4.4, "Engineers build energy systems in a megacity."],
    ["Family Shift", "series", "Comedy", 2023, 4.0, "A family opens a restaurant overnight."],
    ["Red Sprint", "movie", "Action", 2022, 4.6, "Racers become targets of cyber criminals."],
    ["Paper Moonlight", "movie", "Drama", 2017, 3.8, "A writer revisits old letters and memories."],
    ["Echo Unit", "series", "Action", 2021, 4.3, "A tactical team handles impossible missions."]
  ];

  db.contents = seedContent.map((item) => ({
    id: nextId(db, "content"),
    title: item[0],
    type: item[1],
    categoryId: categoryIdByName.get(item[2]),
    year: item[3],
    rating: item[4],
    description: item[5]
  }));

  if (!db.users.find((u) => u.email === "admin@estflix.test")) {
    const adminUserId = nextId(db, "user");
    db.users.push({
      id: adminUserId,
      email: "admin@estflix.test",
      passwordHash: hashPassword("admin")
    });

    db.profiles.push({
      id: nextId(db, "profile"),
      userId: adminUserId,
      name: "Admin",
      role: "ADMIN"
    });
  }

  saveDb(db);
}

export function passwordHash(password) {
  return hashPassword(password);
}
