// This deters common inspection shortcuts. Browser menus and external tools remain available.
if (window.PORTFOLIO_CONFIG?.restrictInspection) {
  const editable = target => target instanceof Element &&
    target.closest('input, textarea, select, [contenteditable="true"]');
  document.addEventListener('contextmenu', event => {
    if (!editable(event.target)) event.preventDefault();
  });
  document.addEventListener('keydown', event => {
    if (editable(event.target)) return;
    const key = event.key.toLowerCase();
    const modifier = event.ctrlKey || event.metaKey;
    if (key === 'f12' || (modifier && event.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (event.metaKey && event.altKey && ['i', 'j', 'c'].includes(key)) ||
        (modifier && key === 'u')) event.preventDefault();
  });
}
