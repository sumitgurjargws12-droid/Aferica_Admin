export const THEME_STORAGE_KEY = "africas-bet-deshboad-theme";
export const THEME_CHANGE_EVENT = "deshboad-theme-change";

export const DARK_LOGO_PATH = "/favicon-dark.svg";
export const LIGHT_LOGO_PATH = "/favicon-light.svg";

export function subscribeTheme(callback) {
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => window.removeEventListener(THEME_CHANGE_EVENT, callback);
}

export function getThemeSnapshot() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function getThemeServerSnapshot() {
  return "light";
}

export function getLogoForTheme(theme) {
  return theme === "dark" ? DARK_LOGO_PATH : LIGHT_LOGO_PATH;
}

export function syncDocumentFavicon(theme) {
  if (typeof document === "undefined") return;
  const href = getLogoForTheme(theme);
  const svgIcons = document.querySelectorAll(
    'link[rel="icon"][type="image/svg+xml"]'
  );
  svgIcons.forEach((link) => {
    link.setAttribute("href", href);
  });

  let activeIcon = document.getElementById("ab-theme-favicon");
  if (!activeIcon) {
    activeIcon = document.createElement("link");
    activeIcon.id = "ab-theme-favicon";
    activeIcon.rel = "icon";
    activeIcon.type = "image/svg+xml";
    document.head.appendChild(activeIcon);
  }
  activeIcon.setAttribute("href", href);
}
