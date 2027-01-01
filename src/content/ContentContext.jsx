import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CALENDLY_URL, SOFTWARE_ROUTES } from "../config/software.js";
import { DEFAULT_CONTENT } from "./defaults.js";
import { normalizeContent } from "./normalize.js";
import { safeHref } from "./safe.js";

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => normalizeContent(DEFAULT_CONTENT));

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content", { credentials: "same-origin" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled || !data?.content) return;
        setContent(normalizeContent(data.content));
      })
      .catch(() => {
        // Keep the built-in defaults if the content service is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => {
    const calendlyUrl =
      safeHref(content.contact?.calendlyUrl || content.site?.calendlyUrl, CALENDLY_URL) || CALENDLY_URL;
    return {
      content,
      calendlyUrl,
      salesEmail: content.contact?.salesEmail || content.site?.salesEmail || DEFAULT_CONTENT.site.salesEmail,
      supportEmail: content.contact?.supportEmail || content.site?.supportEmail || DEFAULT_CONTENT.site.supportEmail,
      routes: SOFTWARE_ROUTES,
    };
  }, [content]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const value = useContext(ContentContext);
  if (!value) {
    return {
      content: DEFAULT_CONTENT,
      calendlyUrl: CALENDLY_URL,
      salesEmail: DEFAULT_CONTENT.site.salesEmail,
      supportEmail: DEFAULT_CONTENT.site.supportEmail,
      routes: SOFTWARE_ROUTES,
    };
  }
  return value;
}
