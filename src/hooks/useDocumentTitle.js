import { useEffect } from 'react';

/** Sets the browser tab title for the current page, e.g. "Cart | ShopEase". */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ShopEase (Demo)` : 'ShopEase (Demo) — Fashion & Lifestyle Accessories';
  }, [title]);
}
