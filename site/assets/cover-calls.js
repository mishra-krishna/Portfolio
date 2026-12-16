/* Cover: Plate 1, an 1893 switch-room with the scorer's boxes over it. One call stopped dead and its box still says pass.
   Check it and the red pencil corrects it the way the real fix did: strike the pass, mark the gap, write "undetermined". */
(() => {
  const fig = document.querySelector('[data-cover-calls]');
  if (!fig) return;
  const caption = document.querySelector('[data-cover-label]');
  const AFTER = 'Old scorers counted a missing verdict as a pass. Mine marks it undetermined.';

  function check() {
    fig.classList.remove('is-corrected');
    void fig.offsetWidth; // restart the pencil if it has already drawn
    fig.classList.add('is-corrected');
    if (caption) caption.textContent = AFTER;
  }
  document.querySelectorAll('[data-replay-failure]').forEach(b => b.addEventListener('click', check));

  // Once per visit, hovering the name reads it out in katakana for a beat.
  const name = document.getElementById('name');
  const word = name && name.firstElementChild;
  if (word) name.addEventListener('pointerenter', () => {
    if (name.dataset.kana) return;
    name.dataset.kana = '1';
    word.textContent = 'クリシュナ';
    word.classList.add('is-kana');
    setTimeout(() => { word.textContent = 'Krishna'; word.classList.remove('is-kana'); }, 900);
  });

  // Watch the verdict itself so an expanded scoring sheet cannot delay the strike.
  const verdict = document.querySelector('.trace-proof-sheet .is-to');
  if (verdict && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    verdict.classList.add('is-strike-pending');
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      verdict.classList.remove('is-strike-pending');
      io.disconnect();
    }, { threshold: 0.7 });
    io.observe(verdict);
  }
})();
