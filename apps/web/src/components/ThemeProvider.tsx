"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AppTheme = "default" | "dark" | "light";

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "default",
  setTheme: () => {},
});

export const useAppTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>("default");

  useEffect(() => {
    const saved = localStorage.getItem("polymind_theme") as AppTheme | null;
    const initial: AppTheme =
      saved === "dark" || saved === "light" || saved === "default" ? saved : "default";
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);
    document.documentElement.style.colorScheme = initial === "light" ? "light" : "dark";
  }, []);

  const setTheme = (next: AppTheme) => {
    setThemeState(next);
    localStorage.setItem("polymind_theme", next);
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.style.colorScheme = next === "light" ? "light" : "dark";
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
