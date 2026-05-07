import { bootstrapData, login, redirectIfAlreadyAuthenticated, register } from "../services/authService.js";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const authNotice = document.getElementById("authNotice");

function setNotice(message, type = "") {
  authNotice.textContent = message;
  authNotice.className = `notice${type ? ` ${type}` : ""}`;
}

bootstrapData();
redirectIfAlreadyAuthenticated();

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const rememberMe = document.getElementById("rememberMe").checked;

  const result = login(email, password, rememberMe);
  setNotice(result.message, result.ok ? "ok" : "error");
  if (result.ok) {
    window.location.href = "profiles.html";
  }
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;
  const result = register(email, password);
  setNotice(result.message, result.ok ? "ok" : "error");
  if (result.ok) {
    registerForm.reset();
  }
});
