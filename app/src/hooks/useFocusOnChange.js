import { useEffect, useRef } from "react";

const HEADER_HEIGHT = 72;

/** Focus an element without jumping the page, scrolling only if its top is out of view. */
export function focusContent(node) {
  if (!node) return;
  node.focus({ preventScroll: true });
  const { top } = node.getBoundingClientRect();
  if (top < HEADER_HEIGHT || top > window.innerHeight) node.scrollIntoView?.({ block: "start" });
}

/** True when the focused control has been removed, which drops focus on the page body. */
export const isFocusLost = () =>
  !document.activeElement || document.activeElement === document.body;

/**
 * Keeps keyboard focus with the content. When `value` changes and the control
 * that changed it is gone, focus moves to the element holding the returned ref
 * (give it tabIndex={-1}). Never runs on first render, and never takes focus
 * from something the user is still on. If the element is not there yet, it
 * waits for the render that brings it.
 */
export default function useFocusOnChange(value) {
  const ref = useRef(null);
  const previous = useRef(value);
  const pending = useRef(false);

  useEffect(() => {
    if (previous.current !== value) {
      previous.current = value;
      pending.current = true;
    }
    if (!pending.current || !ref.current) return;
    pending.current = false;
    if (isFocusLost()) focusContent(ref.current);
  });

  return ref;
}
