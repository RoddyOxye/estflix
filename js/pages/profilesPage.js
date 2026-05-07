import { bootstrapData, requireUser, logout, setActiveProfile } from "../services/authService.js";
import { createProfile, deleteProfile, listProfilesForCurrentUser } from "../services/profileService.js";
import { clear, createButton, el } from "../ui/dom.js";

bootstrapData();
if (!requireUser()) {
  throw new Error("redirecting");
}

const profilesList = document.getElementById("profilesList");
const createProfileForm = document.getElementById("createProfileForm");
const notice = document.getElementById("profilesNotice");
const roleSelect = document.getElementById("profileRole");
const logoutBtn = document.getElementById("logoutBtn");

function setNotice(message, type = "") {
  notice.textContent = message;
  notice.className = `notice${type ? ` ${type}` : ""}`;
}

function renderProfiles() {
  clear(profilesList);
  const profiles = listProfilesForCurrentUser();

  profiles.forEach((profile) => {
    const item = el("div", { className: "card profile-item" }, [
      el("strong", { text: profile.name }),
      el("span", { className: "muted", text: profile.role }),
      createButton("Select", "btn btn-primary", () => {
        setActiveProfile(profile.id);
        window.location.href = "home.html";
      }),
      createButton("Delete", "btn btn-danger", () => {
        const result = deleteProfile(profile.id);
        setNotice(result.message, result.ok ? "ok" : "error");
        if (result.ok) renderProfiles();
      })
    ]);
    profilesList.appendChild(item);
  });
}

createProfileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("profileName").value;
  const role = roleSelect.value;
  const result = createProfile(name, role);
  setNotice(result.message, result.ok ? "ok" : "error");
  if (result.ok) {
    createProfileForm.reset();
    roleSelect.value = "USER";
    renderProfiles();
  }
});

logoutBtn.addEventListener("click", () => {
  logout();
  window.location.href = "login.html";
});

renderProfiles();
