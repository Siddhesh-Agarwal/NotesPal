export const THEME_STORAGE_KEY = "notespal-theme";

export type Theme = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "system" || value === "light" || value === "dark";
}

export function getStoredTheme(): Theme {
  if (typeof window === "undefined") {
    return "system";
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function resolveTheme(
  theme: Theme,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (theme === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return theme;
}

export function applyTheme(
  theme: Theme,
  systemPrefersDark: boolean,
): ResolvedTheme {
  const resolved = resolveTheme(theme, systemPrefersDark);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  return resolved;
}

export const themeInitScript = `(function(){var d=false;try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="dark"){d=true;}else if(t!=="light"){d=window.matchMedia("(prefers-color-scheme: dark)").matches;}}catch(e){try{d=window.matchMedia("(prefers-color-scheme: dark)").matches;}catch(e){}}var r=document.documentElement;if(d){r.classList.add("dark");}else{r.classList.remove("dark");}r.style.colorScheme=d?"dark":"light";})();`;
