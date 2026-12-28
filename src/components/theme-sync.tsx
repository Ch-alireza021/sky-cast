"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

function applyStoredTheme() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("theme");
  } catch {
    // Fall back to the system preference.
  }
  const dark = stored
    ? stored === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
}

export function ThemeSync({ locale }: { locale: string }) {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
  });

  useLayoutEffect(() => {
    applyStoredTheme();
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", applyStoredTheme);
    return () => media.removeEventListener("change", applyStoredTheme);
  }, [locale]);

  return null;
}
