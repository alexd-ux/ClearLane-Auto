"use client";

import { useEffect, useState } from "react";
import { captureAttribution, type Attribution } from "./attribution";

/** Returns the visit's attribution params. Empty during static render, filled after mount. */
export function useAttribution(): Attribution {
  const [attribution, setAttribution] = useState<Attribution>({});
  useEffect(() => {
    setAttribution(captureAttribution());
  }, []);
  return attribution;
}
