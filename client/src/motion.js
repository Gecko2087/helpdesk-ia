import { useLayoutEffect, useRef } from "react";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The button that was pressed disappears with each step, so focus moves to what replaced it.
export function reveal(selector) {
  requestAnimationFrame(() => {
    const node = document.querySelector(selector);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  });
}

// Layout position inside the board. Unlike getBoundingClientRect it ignores running transforms.
function place(node, board) {
  let x = 0;
  let y = 0;
  for (let current = node; current && current !== board; current = current.offsetParent) {
    x += current.offsetLeft;
    y += current.offsetTop;
  }
  return { x, y, spiked: node.dataset.place === "spike" };
}

// Slides each slip from where it was to where it is now, and spikes the ones that leave the rail.
export function useSlipMotion(boardRef) {
  const previous = useRef(new Map());
  const width = useRef(0);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) { previous.current = new Map(); return; }
    const resized = width.current !== board.offsetWidth;
    width.current = board.offsetWidth;
    const next = new Map();
    for (const node of board.querySelectorAll("[data-slip]")) {
      const now = place(node, board);
      const before = previous.current.get(node.dataset.slip);
      next.set(node.dataset.slip, now);
      if (!before || resized || reducedMotion()) continue;
      const dx = before.x - now.x;
      const dy = before.y - now.y;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) continue;
      if (before.spiked !== now.spiked) {
        node.animate(now.spiked
          ? [
              { transform: `translate(${dx}px, ${dy}px) rotate(0deg)`, zIndex: 9, easing: "cubic-bezier(.4,0,.2,1)" },
              { transform: "translate(0, -150px) rotate(5deg)", zIndex: 9, offset: .68, easing: "cubic-bezier(.7,0,1,.6)" },
              { transform: "translate(0, 7px)", zIndex: 9, offset: .9 },
              { transform: "none", zIndex: 9 }
            ]
          : [{ transform: `translate(${dx}px, ${dy}px) rotate(-6deg)`, zIndex: 11 }, { transform: "none", zIndex: 11 }],
        { duration: 820, easing: "cubic-bezier(.2,.8,.3,1)" });
        continue;
      }
      // Paper and clip move separately so the rail stays between them.
      for (const part of node.children) {
        part.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration: 640, easing: "cubic-bezier(.3,.1,.2,1)" });
      }
      if (now.spiked) continue;
      // The paper trails behind the clip and settles.
      const lean = Math.max(-13, Math.min(13, -dx / 22));
      node.querySelector(".slip")?.animate(
        [0, lean, -lean * .7, lean * .35, -lean * .12, 0].map(angle => ({ transform: `rotate(${angle}deg)` })),
        { duration: 1300, easing: "ease-in-out" });
    }
    previous.current = next;
  });
}
