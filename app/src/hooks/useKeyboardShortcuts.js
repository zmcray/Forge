import { useEffect } from "react";

// Several question cards are mounted at once, so a key has to belong to one of
// them: the card holding the event target, or else the card the user last
// focused or clicked. A caller without a scopeRef is page level (Escape).
const scopes = new Set();
let activeScope = null;

function ownsKey(node, target) {
  if (node.contains(target)) return true;
  if (target !== document.body && target !== document.documentElement) return false;
  if (activeScope?.isConnected) return activeScope === node;
  return scopes.size === 1;
}

export default function useKeyboardShortcuts(handlers) {
  // handlers: { onScore(n), onReveal(), onBack(), enabled, scopeRef }
  const { scopeRef } = handlers;

  useEffect(() => {
    const node = scopeRef?.current;
    if (!node) return undefined;
    const activate = () => {
      activeScope = node;
    };
    scopes.add(node);
    node.addEventListener("focusin", activate);
    node.addEventListener("pointerdown", activate);
    return () => {
      scopes.delete(node);
      if (activeScope === node) activeScope = null;
      node.removeEventListener("focusin", activate);
      node.removeEventListener("pointerdown", activate);
    };
  }, [scopeRef]);

  useEffect(() => {
    if (!handlers.enabled) return undefined;

    function handleKeyDown(e) {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const node = handlers.scopeRef?.current;
      if (handlers.scopeRef && !(node && ownsKey(node, e.target))) return;
      const modal = document.querySelector('[aria-modal="true"]');
      if (modal && !modal.contains(e.target)) return;

      const { tagName } = e.target;
      if (tagName === "TEXTAREA" || tagName === "SELECT") return;
      if (tagName === "INPUT") {
        // The one input shortcut: Enter commits a numeric answer on its own card.
        if (e.key === "Enter" && "numericAnswer" in e.target.dataset && node && handlers.onReveal) {
          e.preventDefault();
          handlers.onReveal();
        }
        return;
      }

      // 1-5 for scoring
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 5 && handlers.onScore) {
        e.preventDefault();
        handlers.onScore(num);
        return;
      }

      // Enter to reveal; a focused button or link keeps its own Enter.
      if (e.key === "Enter" && handlers.onReveal && tagName !== "BUTTON" && tagName !== "A") {
        e.preventDefault();
        handlers.onReveal();
        return;
      }

      // Escape to go back
      if (e.key === "Escape" && handlers.onBack) {
        e.preventDefault();
        handlers.onBack();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);
}
