import { useEffect } from "react";

const SITE_NAME = "Deadlock Stat";

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    let tag = document.head.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    if (description) tag.content = description;
  }, [title, description]);
}
