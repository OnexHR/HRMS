import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

let previousPanelKey: string | null = null;

export function useSidebarScroll(
  panelKey: string,
  navRef: { current: HTMLElement | null },
) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const lastHandledLocationKey = useRef<string | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const panelChanged = previousPanelKey !== null && previousPanelKey !== panelKey;
    const initialLoad = previousPanelKey === null && navigationType === "POP";
    const repeatedInitialPop =
      navigationType === "POP" && lastHandledLocationKey.current === location.key;

    if (initialLoad || panelChanged || repeatedInitialPop) {
      nav.scrollTop = 0;
    } else {
      nav.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
    }

    previousPanelKey = panelKey;
    lastHandledLocationKey.current = location.key;
  }, [location.key, location.pathname, navRef, navigationType, panelKey]);
}
