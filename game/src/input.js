// input.js — keyboard + mouse play: type letters, click tiles, Enter to forge.
export function attachInput(handlers) {
  const { onLetter, onBackspace, onSubmit, onClear } = handlers;

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      onLetter(key.toUpperCase());
    } else if (key === 'Backspace') {
      event.preventDefault();
      onBackspace();
    } else if (key === 'Enter') {
      event.preventDefault();
      onSubmit();
    } else if (key === 'Escape') {
      event.preventDefault();
      onClear();
    }
  });

  // Click a rack tile to add its letter; click a letter in the current word to remove it.
  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('[data-letter]');
    if (!tile) return;
    onLetter(tile.dataset.letter);
  });
  document.getElementById('current-word').addEventListener('click', (event) => {
    const tile = event.target.closest('[data-index]');
    if (!tile) return;
    onBackspace(Number(tile.dataset.index));
  });
}
