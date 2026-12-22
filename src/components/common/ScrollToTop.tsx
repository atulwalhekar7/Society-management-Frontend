import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  // All layouts scroll the window (no overflow-auto scroll container), so reset
  // the window on route change. The sidebar is fixed-position and untouched,
  // so the selected menu item stays visible.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
