import { useEffect } from 'react';

const BASE = 'SoleFlow';

/** Sets the document title (and restores the default on unmount). */
export const useDocumentTitle = (title) => {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — ${BASE}` : `${BASE} — Premium Sneakers, Engineered for Motion`;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

export default useDocumentTitle;
