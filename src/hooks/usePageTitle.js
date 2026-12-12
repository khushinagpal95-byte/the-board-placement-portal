import { useEffect } from "react";

// Sets the browser tab title for a page (helps accessibility and bookmarks).
// Restores the previous title when the page is left.
export default function usePageTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · The Board`;
    return () => { document.title = previous; };
  }, [title]);
}
