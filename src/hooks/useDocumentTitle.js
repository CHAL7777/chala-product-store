import { useEffect } from 'react';

const BASE = 'SOLEVA';

/** Sets the document title (and restores the default on unmount). */
export const useDocumentTitle = (title) => {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — ${BASE}` : `${BASE} — Step Into Your Flow`;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

export default useDocumentTitle;
