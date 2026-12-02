import { useEffect, useState } from "react";

// Track devices that do not have hover input so scroll motion can stay light.
function useTouch() {
  const [isTouch, setIsTouch] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(hover: none)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: none)");
    const update = (event) => setIsTouch(event.matches);
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return isTouch;
}

export default useTouch;
