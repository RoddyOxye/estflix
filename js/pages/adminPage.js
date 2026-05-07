import { bootstrapData, getActiveProfile, requireActiveProfile } from "../services/authService.js";
import {
  createCategory,
  createOrUpdateContent,
  deleteCategory,
  deleteContent,
  listAdminData
} from "../services/adminService.js";
import { clear, createButton, el } from "../ui/dom.js";
import { getCategoryName } from "../services/contentService.js";
import { renderMainNavbar } from "../ui/navbar.js";

bootstrapData();
if (!requireActiveProfile()) {
  throw new Error("redirecting");
}

const activeProfile = getActiveProfile();
if (!activeProfile || activeProfile.role !== "ADMIN") {
  window.location.href = "home.html";
  throw new Error("forbidden");
}

const nav = document.getElementById("mainNav");
renderMainNavbar(nav, { withSearch: false });

const categoryTableContainer = document.getElementById("categoryTableContainer");
const contentTableContainer = document.getElementById("contentTableContainer");
const categoryForm = document.getElementById("createCategoryForm");
const contentForm = document.getElementById("contentForm");
const categorySelect = document.getElementById("contentCategory");
const contentIdInput = document.getElementById("contentId");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const adminNotice = document.getElementById("adminNotice");

function setNotice(message, type = "") {
  adminNotice.textContent = message;
  adminNotice.className = `notice${type ? ` ${type}` : ""}`;
}

function fillCategorySelect(categories) {
  clear(categorySelect);
  categories.forEach((category) => {
    categorySelect.appendChild(el("option", { value: category.id, text: category.name }));
  });
}

function resetContentForm() {
  contentIdInput.value = "";
  contentForm.reset();
}

function renderCategoryTable(categories, contents) {
  clear(categoryTableContainer);
  const table = el("table", {}, []);
  const thead = el("thead");
  const headerRow = el("tr", {}, [
    el("th", { text: "ID" }),
    el("th", { text: "Name" }),
    el("th", { text: "Associated content" }),
    el("th", { text: "Actions" })
  ]);
  thead.appendChild(headerRow);

  const tbody = el("tbody");
  categories.forEach((category) => {
    const associatedCount = contents.filter((content) => content.categoryId === category.id).length;
    const actions = el("td");
    actions.appendChild(
      createButton("Delete", "btn btn-danger", () => {
        const result = deleteCategory(category.id);
        setNotice(result.message, result.ok ? "ok" : "error");
        if (result.ok) renderAll();
      })
    );

    tbody.appendChild(
      el("tr", {}, [
        el("td", { text: String(category.id) }),
        el("td", { text: category.name }),
        el("td", { text: String(associatedCount) }),
        actions
      ])
    );
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  categoryTableContainer.appendChild(table);
}

function renderContentTable(categories, contents) {
  clear(contentTableContainer);

  const table = el("table");
  const thead = el("thead");
  const headerRow = el("tr", {}, [
    el("th", { text: "ID" }),
    el("th", { text: "Title" }),
    el("th", { text: "Type" }),
    el("th", { text: "Category" }),
    el("th", { text: "Year" }),
    el("th", { text: "Rating" }),
    el("th", { text: "Actions" })
  ]);
  thead.appendChild(headerRow);

  const tbody = el("tbody");
  contents.forEach((content) => {
    const actions = el("td");
    actions.appendChild(
      createButton("Edit", "btn", () => {
        contentIdInput.value = String(content.id);
        document.getElementById("contentTitle").value = content.title;
        document.getElementById("contentDescription").value = content.description;
        document.getElementById("contentType").value = content.type;
        document.getElementById("contentCategory").value = String(content.categoryId);
        document.getElementById("contentYear").value = String(content.year);
        document.getElementById("contentRating").value = String(content.rating);
      })
    );
    actions.appendChild(
      createButton("Delete", "btn btn-danger", () => {
        const result = deleteContent(content.id);
        setNotice(result.message, result.ok ? "ok" : "error");
        if (result.ok) renderAll();
      })
    );

    tbody.appendChild(
      el("tr", {}, [
        el("td", { text: String(content.id) }),
        el("td", { text: content.title }),
        el("td", { text: content.type }),
        el("td", { text: getCategoryName(content.categoryId, categories) }),
        el("td", { text: String(content.year) }),
        el("td", { text: String(content.rating) }),
        actions
      ])
    );
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  contentTableContainer.appendChild(table);
}

function renderAll() {
  const data = listAdminData();
  fillCategorySelect(data.categories);
  renderCategoryTable(data.categories, data.contents);
  renderContentTable(data.categories, data.contents);
}

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("categoryName").value;
  const result = createCategory(name);
  setNotice(result.message, result.ok ? "ok" : "error");
  if (result.ok) {
    categoryForm.reset();
    renderAll();
  }
});

contentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const payload = {
    id: contentIdInput.value || null,
    title: document.getElementById("contentTitle").value,
    description: document.getElementById("contentDescription").value,
    type: document.getElementById("contentType").value,
    categoryId: document.getElementById("contentCategory").value,
    year: document.getElementById("contentYear").value,
    rating: document.getElementById("contentRating").value
  };

  const result = createOrUpdateContent(payload);
  setNotice(result.message, result.ok ? "ok" : "error");
  if (result.ok) {
    resetContentForm();
    renderAll();
  }
});

cancelEditBtn.addEventListener("click", () => {
  resetContentForm();
});

renderAll();
