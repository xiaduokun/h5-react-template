function calcFontSize() {
  const width = Math.min(document.documentElement.clientWidth, 540);
  const base = 375;
  const size = (width / base) * 16;
  const clamped = Math.max(12, Math.min(20, size));
  document.documentElement.style.fontSize = `${clamped}px`;
}

export function setupFlexible() {
  calcFontSize();
  window.addEventListener("resize", calcFontSize);
  window.addEventListener("orientationchange", calcFontSize);
}
