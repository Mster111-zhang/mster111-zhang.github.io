for (const group of document.querySelectorAll('[data-switcher]')) {
  const controls = group.querySelector('.view-controls');
  const buttons = [...controls.querySelectorAll('button[aria-controls]')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));

  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      panels[i].hidden = i !== index;
    });
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => show(index)));
  show(0);
  controls.hidden = false;
}
