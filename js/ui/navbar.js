import { getActiveProfile, getSession, logout } from "../services/authService.js";
import { el, clear } from "./dom.js";

function getQueryType() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type");
  if (type === "movie" || type === "series") return type;
  return null;
}

function createSearchInput(initialValue) {
  return el("input", {
    type: "search",
    id: "navSearch",
    class: "search-input",
    placeholder: "Search title...",
    value: initialValue || ""
  });
}

export function renderMainNavbar(container, options = {}) {
  clear(container);
  const activeProfile = getActiveProfile();
  const type = getQueryType();

  const left = el("div", { className: "nav-left" }, [
    el("a", { className: "brand-link", href: "home.html", text: "EstFlix" }),
    el("a", { className: "link", href: "home.html?type=movie", text: "Movies" }),
    el("a", { className: "link", href: "home.html?type=series", text: "Series" })
  ]);

  const center = el("div", { className: "nav-center" });
  if (options.withSearch) {
    const searchValue = options.searchValue || new URLSearchParams(window.location.search).get("q") || "";
    const searchInput = createSearchInput(searchValue);
    searchInput.addEventListener("input", () => {
      const params = new URLSearchParams(window.location.search);
      const nextValue = searchInput.value.trim();
      if (nextValue) params.set("q", nextValue);
      else params.delete("q");
      if (type) params.set("type", type);
      const qs = params.toString();
      const target = `${window.location.pathname.split("/").pop()}${qs ? `?${qs}` : ""}`;
      window.location.href = target;
    });
    center.appendChild(searchInput);
  }

  const rightChildren = [el("a", { className: "link", href: "profiles.html", text: "Change profile" })];
  if (activeProfile?.role === "ADMIN") {
    rightChildren.push(el("a", { className: "link", href: "admin.html", text: "Admin" }));
  }

  rightChildren.push(
    el(
      "button",
      {
        className: "btn",
        type: "button",
        text: "Logout",
        onclick: () => {
          logout();
          window.location.href = "login.html";
        }
      },
      []
    )
  );

  const right = el("div", { className: "nav-right" }, rightChildren);

  container.appendChild(left);
  container.appendChild(center);
  container.appendChild(right);
}

export function redirectIfNoSession() {
  const session = getSession();
  if (!session?.userId) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}
