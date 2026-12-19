import type { LocaleContent } from "./i18n";

type Tooltips = LocaleContent["calculator"]["tooltips"];

const VIEWPORT_MARGIN = 16;
const TRIGGER_GAP = 6;

let activeTrigger: HTMLElement | null = null;

const popover = () => document.getElementById("tax-info-popover") as HTMLElement;

function show(trigger: HTMLElement, tooltips: Tooltips): void {
  hide();
  activeTrigger = trigger;
  trigger.setAttribute("aria-describedby", "tax-info-popover");

  const item = tooltips[trigger.dataset.tooltipId as keyof Tooltips];
  for (const part of ["title", "desc", "formula"] as const) {
    document.getElementById(`popover-${part}`)!.textContent = item[part];
  }

  const el = popover();
  el.hidden = false;

  // Below the term, or above it when there is no room; always inside the viewport
  const anchor = trigger.getBoundingClientRect();
  const { width, height } = el.getBoundingClientRect();
  const maxLeft = window.innerWidth - width - VIEWPORT_MARGIN;
  const left = Math.max(VIEWPORT_MARGIN, Math.min(anchor.left, maxLeft));
  const below = anchor.bottom + TRIGGER_GAP;
  const fitsBelow = below + height <= window.innerHeight - VIEWPORT_MARGIN;
  const top = fitsBelow ? below : Math.max(VIEWPORT_MARGIN, anchor.top - height - TRIGGER_GAP);

  el.style.left = `${left + window.scrollX}px`;
  el.style.top = `${top + window.scrollY}px`;
}

function hide(): void {
  activeTrigger?.removeAttribute("aria-describedby");
  activeTrigger = null;
  popover().hidden = true;
}

/**
 * Wires up the explained tax terms: hover with a mouse, tap to toggle on a
 * touchscreen, focus (and Enter/Space to toggle) with a keyboard.
 */
export function initTooltips(getTooltips: () => Tooltips): void {
  document.querySelectorAll<HTMLElement>(".tax-term-info").forEach((trigger) => {
    const open = () => show(trigger, getTooltips());
    const toggle = () => (activeTrigger === trigger ? hide() : open());

    trigger.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") open();
    });
    trigger.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") hide();
    });

    // A press also moves focus, so only keyboard focus opens the tooltip here
    trigger.addEventListener("focus", () => {
      if (trigger.matches(":focus-visible")) open();
    });
    trigger.addEventListener("blur", hide);

    let pressedWithMouse = false;
    trigger.addEventListener("pointerdown", (e) => {
      pressedWithMouse = e.pointerType === "mouse";
    });
    trigger.addEventListener("click", () => (pressedWithMouse ? open() : toggle()));

    trigger.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggle();
    });
  });

  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest(".tax-term-info")) hide();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
}
