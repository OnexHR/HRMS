import React from "react";

export function useSynchronizedBadgeShine() {
  const [shineDelay, setShineDelay] = React.useState("0s");
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setShineDelay(`-${(performance.now() % 3200) / 1000}s`);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const shineStyle: React.CSSProperties & {
    "--org-admin-shine-delay": string;
  } = { "--org-admin-shine-delay": shineDelay };
  return shineStyle;
}
