import { bootstrapData, requireActiveProfile } from "../services/authService.js";
import {
  getCategoryName,
  getContentById,
  getRecommendations,
  isFavorite,
  markWatched,
  toggleFavorite
} from "../services/contentService.js";
import { clear, createButton, el } from "../ui/dom.js";
import { renderMainNavbar } from "../ui/navbar.js";

bootstrapData();
if (!requireActiveProfile()) {
  throw new Error("redirecting");
}

const nav = document.getElementById("mainNav");
renderMainNavbar(nav, { withSearch: false });

const detailCard = document.getElementById("detailCard");
const recommendationGrid = document.getElementById("recommendationGrid");
const notice = document.getElementById("detailNotice");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

function setNotice(message, type = "") {
  notice.textContent = message;
  notice.className = `notice${type ? ` ${type}` : ""}`;
}

function buildSimpleTile(content, categories) {
  return el("article", { className: "tile" }, [
    el("div", { className: "poster", text: content.title }),
    el("strong", { text: content.title }),
    el("span", { className: "muted", text: `${content.type.toUpperCase()} · ⭐ ${content.rating}` }),
    el("span", { className: "muted", text: getCategoryName(content.categoryId, categories) }),
    createButton("Open", "btn", () => {
      window.location.href = `detail.html?id=${content.id}`;
    })
  ]);
}

const data = getContentById(id);
if (!data.content) {
  detailCard.appendChild(el("h1", { text: "Content not found" }));
  detailCard.appendChild(createButton("Back to home", "btn", () => {
    window.location.href = "home.html";
  }));
} else {
  const { content, categories, allContents } = data;
  const favoriteButton = createButton(isFavorite(content.id) ? "Remove favorite" : "Add favorite", "btn", () => {
    const result = toggleFavorite(content.id);
    setNotice(result.message, result.ok ? "ok" : "error");
    favoriteButton.textContent = result.favorite ? "Remove favorite" : "Add favorite";
  });

  detailCard.appendChild(el("h1", { text: content.title }));
  detailCard.appendChild(el("p", { className: "muted", text: `${content.type.toUpperCase()} · ${content.year} · ⭐ ${content.rating}` }));
  detailCard.appendChild(el("p", { className: "muted", text: `Category: ${getCategoryName(content.categoryId, categories)}` }));
  detailCard.appendChild(el("p", { text: content.description }));

  const actions = el("div", { className: "form-row" }, [
    favoriteButton,
    createButton("Watch now", "btn btn-primary", () => {
      const result = markWatched(content.id);
      setNotice(result.message, result.ok ? "ok" : "error");
    }),
    createButton("Back", "btn", () => {
      window.location.href = "home.html";
    })
  ]);

  detailCard.appendChild(actions);

  const recommendations = getRecommendations(content, allContents);
  clear(recommendationGrid);
  if (recommendations.length === 0) {
    recommendationGrid.appendChild(el("p", { className: "muted", text: "No recommendations yet." }));
  } else {
    recommendations.forEach((entry) => recommendationGrid.appendChild(buildSimpleTile(entry, categories)));
  }
}
