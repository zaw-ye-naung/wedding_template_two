const ADMIN_USERNAME = "planner";
const ADMIN_PASSWORD = "garden2027";

const loginForm = document.querySelector("#responses-login");
const usernameInput = document.querySelector("#responses-username");
const passwordInput = document.querySelector("#responses-password");
const loginMessage = document.querySelector("#responses-login-message");
const logoutButton = document.querySelector("#responses-logout");
const responsesContent = document.querySelector(".responses-page");
const spreadsheetFrame = document.querySelector(".responses-frame");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (usernameInput.value.trim() !== ADMIN_USERNAME || passwordInput.value !== ADMIN_PASSWORD) {
    loginMessage.textContent = "အသုံးပြုသူအမည် သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်။";
    loginMessage.hidden = false;
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  loginMessage.hidden = true;
  loginForm.hidden = true;
  logoutButton.hidden = false;
  responsesContent.hidden = false;
  spreadsheetFrame.src = spreadsheetFrame.dataset.src;
});

logoutButton.addEventListener("click", () => {
  responsesContent.hidden = true;
  spreadsheetFrame.removeAttribute("src");
  logoutButton.hidden = true;
  loginForm.hidden = false;
  loginForm.reset();
  loginMessage.hidden = true;
  usernameInput.focus();
});