export function focusGameCanvas(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.tagName !== 'CANVAS') {
    active.blur();
  }

  const canvas = document.querySelector<HTMLCanvasElement>('#game-container canvas');
  if (!canvas) return;

  if (canvas.tabIndex < 0) {
    canvas.tabIndex = 0;
  }
  canvas.style.outline = 'none';
  canvas.focus({ preventScroll: true });
}
