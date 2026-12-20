const invitationThemes = {
  one: { stylesheet: "assets/css/responsive.theme_one.css", color: "#fffaf8" },
  two: { stylesheet: "assets/css/responsive.theme_two.css", color: "#f8f8f9" },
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

  const updateThemeLinks = () => {
    document.querySelectorAll("[data-theme-link]").forEach((link) => {
      const url = new URL(link.href, window.location.href);
      url.searchParams.set("theme", selectedTheme);
      link.href = url.href;
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateThemeLinks, { once: true });
  } else {
    updateThemeLinks();
  }
}