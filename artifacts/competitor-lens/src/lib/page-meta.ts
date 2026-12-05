import { useEffect } from "react";

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
  }, [title, description]);
}

export function goToLogin(url: string) {
  // Full browser navigation; escape iframes so Google's consent screen can render.
  try {
    if (window.top && window.top !== window.self) {
      window.top.location.href = new URL(url, window.location.href).toString();
      return;
    }
  } catch {
    window.open(url, "_blank", "noopener");
    return;
  }
  window.location.assign(url);
}
