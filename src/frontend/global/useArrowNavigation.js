import { useEffect } from 'react';

const directions = new Map([
  ['ArrowLeft', -1], ['ArrowUp', -1], ['ArrowRight', 1], ['ArrowDown', 1],
]);

const controls = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]';
const nativeArrowControls = 'input, select, textarea, [contenteditable]:not([contenteditable="false"]), [role="tablist"], [role="listbox"], [role="menu"], [role="slider"]';
const hiddenControls = '[hidden], [inert], [aria-hidden="true"]';

function isAvailable(control) {
  return control.tabIndex >= 0 && !control.matches(':disabled, [aria-disabled="true"]')
    && !control.closest(hiddenControls) && control.getClientRects().length > 0
    && getComputedStyle(control).visibility === 'visible';
}

export default function useArrowNavigation(contentId) {
  useEffect(() => {
    function moveFocus(event) {
      const step = directions.get(event.key);
      if (!step || event.defaultPrevented || event.isComposing
        || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const target = document.activeElement;
      if (target?.matches('[role="region"]') || target?.closest(nativeArrowControls)) return;

      const content = document.getElementById(contentId);
      const dialog = [...document.querySelectorAll('dialog[open], .swal-overlay--show-modal .swal-modal')].at(-1);
      const scope = dialog || content?.parentElement;
      if (!scope) return;

      const candidates = [...scope.querySelectorAll(controls)].filter(isAvailable);
      const current = candidates.indexOf(target);
      const next = current >= 0
        ? candidates[current + step]
        : candidates.find(control => dialog || content.contains(control));
      if (!next) return;

      event.preventDefault();
      next.focus();
    }

    document.addEventListener('keydown', moveFocus);
    return () => document.removeEventListener('keydown', moveFocus);
  }, [contentId]);
}
