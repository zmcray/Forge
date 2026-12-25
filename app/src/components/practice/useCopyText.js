import { useEffect, useRef, useState } from "react";

function copyWithTextarea(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(ta);
  return ok;
}

/** `[status, copy]`; status is null, "copied" or "failed", cleared after 2 seconds. */
export default function useCopyText() {
  const [status, setStatus] = useState(null);
  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);

  const copy = async (text) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.warn("[Forge] Clipboard API unavailable, using a textarea:", err);
      ok = copyWithTextarea(text);
    }
    setStatus(ok ? "copied" : "failed");
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setStatus(null), 2000);
  };
  return [status, copy];
}
