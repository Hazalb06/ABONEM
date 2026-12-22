export const COLORBLIND_STORAGE_KEY = "abonem-colorblind";
export const COLORBLIND_CLASS = "colorblind";

export function isColorblindEnabled(): boolean {
  return document.documentElement.classList.contains(COLORBLIND_CLASS);
}

export function setColorblindEnabled(enabled: boolean): void {
  document.documentElement.classList.toggle(COLORBLIND_CLASS, enabled);
  localStorage.setItem(COLORBLIND_STORAGE_KEY, enabled ? "1" : "0");
}
