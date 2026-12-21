// Inline SVG keeps the signature independent of installed fonts.
(() => {
  const slot = document.querySelector('.owner-signature-pill, nav .tools .name, #math-owner');
  if (!slot) return;
  const style = document.createElement('style');
  style.textContent = `
    button.na-autograph {
      appearance:none; display:inline-flex; justify-content:center; align-items:center;
      width:clamp(112px,14vw,146px); min-height:44px; padding:5px 3px; margin:0;
      border:0; background:transparent; box-shadow:none; color:#bd321c;
      cursor:pointer; touch-action:manipulation; vertical-align:middle;
    }
    button.na-autograph:focus-visible { outline:2px solid currentColor; outline-offset:2px }
    [data-theme="dark"] button.na-autograph, .na-night button.na-autograph { color:#ffbd93 }
    button.na-autograph svg {
      display:block; width:100%; height:auto; transform:rotate(-5deg);
      fill:none; stroke:currentColor; stroke-width:4.7; stroke-linecap:round;
      stroke-linejoin:round; overflow:visible; pointer-events:none;
    }
    .owner-top-strip--stage button.na-autograph { width:102px; padding-block:3px }
    .na-math { max-width:1136px; margin:auto; text-align:right;
      padding:calc(4px + env(safe-area-inset-top)) clamp(14px,2.5vw,28px) 0 }
    .na-math + #app .lobby { padding-top:6px }
    nav .tools button.na-autograph { width:clamp(92px,12vw,130px) }
    @media(max-width:430px){
      nav:has(.na-autograph) { gap:4px }
      nav:has(.na-autograph) .logo { letter-spacing:0; gap:5px }
      nav:has(.na-autograph) #theme { padding-inline:8px }
      nav .tools button.na-autograph { width:clamp(76px,24vw,99px) }
    }
    @keyframes na-write { from{stroke-dashoffset:1.01} to{stroke-dashoffset:0} }
    @media(prefers-reduced-motion:no-preference) {
      .na-autograph.drawing path { stroke-dasharray:1.01; animation:na-write .8s ease-out backwards }
      .na-autograph.drawing path:nth-child(2) { animation-delay:.62s }
      .na-autograph.drawing path:nth-child(3) { animation-delay:1.32s; animation-duration:.16s }
      .na-autograph.drawing path:last-child { animation-delay:1.49s; animation-duration:.42s }
    }
  `;
  document.head.append(style);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'na-autograph drawing';
  button.setAttribute('aria-label', 'Na béo · Viết lại chữ ký');
  button.innerHTML = `<svg viewBox="0 0 204 74" aria-hidden="true">
<path pathLength="1" d="M6 35Q13 13 28 12L13 56Q19 28 29 11C34 4 29 50 40 56Q44 32 59 7M71 38C67 24 45 51 54 55Q60 58 72 33Q64 63 80 45"/>
<path pathLength="1" transform="translate(8 0)" d="M88 40C117 8 107 -10 94 24Q83 59 95 55C109 50 116 23 101 37Q91 49 117 43C138 37 127 25 117 37C104 57 125 63 141 40C150 25 160 34 151 49C140 65 132 46 146 35Q149 53 191 30"/>
<path pathLength="1" d="M130 24L143 14"/>
<path pathLength="1" stroke-width="3" d="M12 68Q80 54 182 63Q152 63 124 70"/>
</svg>`;
  button.addEventListener('click', () => {
    button.classList.remove('drawing');
    void button.offsetWidth;
    button.classList.add('drawing');
  });
  slot.replaceWith(button);
})();
