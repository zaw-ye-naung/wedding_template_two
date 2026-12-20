const invitationThemes = {
  one: { stylesheet: "assets/css/responsive.theme_one.css", color: "#fffaf8" },
  two: { stylesheet: "assets/css/responsive.theme_two.css", color: "#fffaf6" },
  three: { stylesheet: "assets/css/responsive.theme_three.css", color: "#fbfcfe" },
};

const selectedTheme = new URLSearchParams(window.location.search).get("theme");
const activeTheme = Object.prototype.hasOwnProperty.call(invitationThemes, selectedTheme)
  ? invitationThemes[selectedTheme]
  : null;

if (activeTheme) {
  const themeStylesheet = document.createElement("link");
  themeStylesheet.rel = "stylesheet";
  themeStylesheet.href = activeTheme.stylesheet;
  document.head.append(themeStylesheet);
  document.querySelector('meta[name="theme-color"]').content = activeTheme.color;
}