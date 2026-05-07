import { bootstrapData, getActiveProfile, requireActiveProfile } from "../services/authService.js";
import { getCategoryName, getFeaturedContent, getPopular, listFilteredContents } from "../services/contentService.js";
import { clear, createButton, el } from "../ui/dom.js";
import { renderMainNavbar } from "../ui/navbar.js";

bootstrapData();
if (!requireActiveProfile()) {
  throw new Error("redirecting");
}

const nav = document.getElementById("mainNav");
renderMainNavbar(nav, { withSearch: true });

const featuredSection = document.getElementById("featuredSection");
const popularGrid = document.getElementById("popularGrid");
const allGrid = document.getElementById("allGrid");
const categoryFilter = document.getElementById("categoryFilter");
const activeProfileLabel = document.getElementById("activeProfileLabel");

const params = new URLSearchParams(window.location.search);
const filters = {
  type: params.get("type") || "",
  categoryId: params.get("categoryId") || "",
  query: params.get("q") || ""
};

const activeProfile = getActiveProfile();
if (activeProfile) {
  activeProfileLabel.textContent = `Profile: ${activeProfile.name} (${activeProfile.role})`;
}

function navigateWithFilters() {
  const qs = new URLSearchParams();
  if (filters.type === "movie" || filters.type === "series") qs.set("type", filters.type);
  if (filters.categoryId) qs.set("categoryId", String(filters.categoryId));
  if (filters.query) qs.set("q", filters.query);
  const queryString = qs.toString();
  window.location.href = `home.html${queryString ? `?${queryString}` : ""}`;
}

function buildTile(content, categories) {
  return el("article", { className: "tile" }, [
    el("div", { className: "poster", text: content.title }),
    el("strong", { text: content.title }),
    el("span", { className: "muted", text: `${content.type.toUpperCase()} · ${content.year} · ⭐ ${content.rating}` }),
    el("span", { className: "muted", text: getCategoryName(content.categoryId, categories) }),
    createButton("View details", "btn", () => {
      window.location.href = `detail.html?id=${content.id}`;
    })
  ]);
}

function renderCategoryFilter(categories) {
  clear(categoryFilter);
  categoryFilter.appendChild(el("option", { value: "", text: "All categories" }));
  categories.forEach((category) => {
    const option = el("option", { value: category.id, text: category.name });
    if (String(category.id) === String(filters.categoryId)) {
      option.selected = true;
    }
    categoryFilter.appendChild(option);
  });

  categoryFilter.addEventListener("change", () => {
    filters.categoryId = categoryFilter.value;
    navigateWithFilters();
  });
}

function renderFeatured(item, categories) {
  clear(featuredSection);
  featuredSection.appendChild(el("h2", { text: "Featured" }));
  if (!item) {
    featuredSection.appendChild(el("p", { className: "muted", text: "No content available for current filters." }));
    return;
  }

  featuredSection.appendChild(
    el("div", { className: "tile" }, [
      el("div", { className: "poster", text: item.title }),
      el("strong", { text: item.title }),
      el("span", { className: "muted", text: `${item.type.toUpperCase()} · ${item.year} · ⭐ ${item.rating}` }),
      el("span", { className: "muted", text: getCategoryName(item.categoryId, categories) }),
      el("p", { text: item.description }),
      createButton("Open details", "btn btn-primary", () => {
        window.location.href = `detail.html?id=${item.id}`;
      })
    ])
  );
}

function renderGrid(target, list, categories) {
  clear(target);
  if (list.length === 0) {
    target.appendChild(el("p", { className: "muted", text: "No content found." }));
    return;
  }
  list.forEach((content) => target.appendChild(buildTile(content, categories)));
}

const { contents, categories } = listFilteredContents(filters);
renderCategoryFilter(categories);
renderFeatured(getFeaturedContent(contents), categories);
renderGrid(popularGrid, getPopular(contents), categories);
renderGrid(allGrid, contents, categories);
