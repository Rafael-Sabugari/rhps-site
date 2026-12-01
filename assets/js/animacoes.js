// Animações do site: títulos que sobem palavra por palavra e a vitrine
// animada pela rolagem (texto gigante, aparelho no centro e cores trocando).
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Títulos: cada palavra sobe de trás de uma máscara quando o bloco aparece
  const splitTitle = (el) => {
    let i = 0;
    const wrapWord = (word, cls) => {
      const outer = document.createElement('span');
      outer.className = 'split-w';
      const inner = document.createElement('span');
      if (cls) inner.className = cls;
      inner.textContent = word;
      inner.style.setProperty('--i', i++);
      outer.appendChild(inner);
      return outer;
    };
    [...el.childNodes].forEach((node) => {
      const isText = node.nodeType === Node.TEXT_NODE;
      if (!isText && node.nodeType !== Node.ELEMENT_NODE) return;
      if (!isText && node.querySelector('a, svg, img')) return;
      const cls = isText ? '' : node.className;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(part) : wrapWord(part, cls));
      });
      node.replaceWith(frag);
    });
  };
  document.querySelectorAll('.hero h1, .section-head h2, .cta h2, .audience h2').forEach(splitTitle);

  // Vitrine animada
  const story = document.querySelector('.story');
  if (!story || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const pin = story.querySelector('.story-pin');
  const words = [...pin.querySelectorAll('.story-word')];
  const imgs = [...pin.querySelectorAll('.story-screen img')];
  const caps = [...pin.querySelectorAll('.story-cap')];
  const dots = [...pin.querySelectorAll('.story-dots i')];
  const chips = [...pin.querySelectorAll('.story-chip')];
  const device = pin.querySelector('.story-device');
  const hint = pin.querySelector('.story-hint');

  // Quebra as palavras gigantes em letras, mantendo o texto para leitores de tela
  words.forEach((w) => {
    w.setAttribute('aria-label', w.textContent.trim());
    w.querySelectorAll('.sw-line').forEach((line) => {
      line.innerHTML = [...line.textContent]
        .map((c) => `<span class="ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`)
        .join('');
    });
  });
  imgs.forEach((img) => { img.loading = 'eager'; });

  const themes = [
    { bg: '#1631b8', ink: '#f4efe4', acc: '#f3dca0' },
    { bg: '#d6b26e', ink: '#0a0f33', acc: '#1631b8' },
    { bg: '#f3ecdc', ink: '#0a0f33', acc: '#b8893b' },
    { bg: '#060a26', ink: '#f4efe4', acc: '#d6b26e' },
  ];
  const tilt = [-4, 5, -3, 3];

  gsap.set(pin, { '--bg': themes[0].bg, '--ink': themes[0].ink, '--acc': themes[0].acc });
  words.forEach((w, i) => {
    gsap.set(w, { autoAlpha: i ? 0 : 1 });
    if (i) gsap.set(w.querySelectorAll('.ch'), { yPercent: 115 });
  });
  imgs.forEach((img, i) => gsap.set(img, { autoAlpha: i ? 0 : 1 }));
  caps.forEach((c, i) => gsap.set(c, { autoAlpha: i ? 0 : 1 }));

  // Entrada: o aparelho e a primeira palavra chegam enquanto a seção sobe
  gsap.timeline({
    scrollTrigger: { trigger: story, start: 'top 90%', end: 'top top', scrub: 0.8 },
  })
    .from(device, { yPercent: 45, rotation: -16, scale: 0.7, ease: 'power2.out' }, 0)
    .from(words[0].querySelectorAll('.ch'), { yPercent: 115, stagger: 0.03, ease: 'power3.out' }, 0.1);

  // Rolagem presa: troca palavra, tela, cor e legenda a cada passo
  const tl = gsap.timeline({
    defaults: { ease: 'power3.inOut' },
    scrollTrigger: {
      trigger: story,
      pin,
      start: 'top top',
      end: () => `+=${window.innerHeight * 3.2}`,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      snap: { snapTo: 'labels', duration: { min: 0.25, max: 0.7 }, delay: 0.35, ease: 'power1.inOut' },
    },
  });

  tl.addLabel('s0', 0).to({}, { duration: 0.6 });
  tl.to(hint, { autoAlpha: 0, duration: 0.3 }, 0.1);

  for (let i = 1; i < words.length; i++) {
    const t = tl.duration();
    const th = themes[i];
    tl.to(words[i - 1].querySelectorAll('.ch'), { yPercent: -115, stagger: 0.015, duration: 0.55, ease: 'power3.in' }, t)
      .set(words[i - 1], { autoAlpha: 0 }, t + 0.6)
      .set(words[i], { autoAlpha: 1 }, t + 0.3)
      .to(words[i].querySelectorAll('.ch'), { yPercent: 0, stagger: 0.02, duration: 0.7, ease: 'power3.out' }, t + 0.35)
      .to(pin, { '--bg': th.bg, '--ink': th.ink, '--acc': th.acc, duration: 0.8, ease: 'power2.inOut' }, t + 0.1)
      .to(device, {
        keyframes: [
          { scale: 0.84, rotation: -tilt[i] * 1.6, rotationY: tilt[i] * 4, duration: 0.45, ease: 'power2.in' },
          { scale: 1, rotation: tilt[i], rotationY: 0, duration: 0.6, ease: 'back.out(1.6)' },
        ],
      }, t)
      .to(imgs[i], { autoAlpha: 1, duration: 0.25, ease: 'none' }, t + 0.42)
      .to(caps[i - 1], { autoAlpha: 0, y: -16, duration: 0.3 }, t)
      .fromTo(caps[i], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 }, t + 0.55)
      .to(dots[i - 1], { opacity: 0.3, scale: 1, duration: 0.3 }, t)
      .to(dots[i], { opacity: 1, scale: 1.5, duration: 0.3 }, t + 0.4)
      .addLabel(`s${i}`, t + 1.05)
      .to({}, { duration: 0.6 }, t + 1.05);
  }

  // Elementos flutuando em velocidades diferentes, como em camadas
  const total = tl.duration();
  chips.forEach((chip, i) => {
    const speed = Number(chip.dataset.speed) || 1;
    tl.fromTo(chip,
      { y: 140 * speed, rotation: (i % 2 ? -1 : 1) * 8 },
      { y: -260 * speed, rotation: (i % 2 ? 1 : -1) * 10, ease: 'none', duration: total },
      0);
  });
  tl.fromTo(device, { y: 20 }, { y: -20, ease: 'none', duration: total }, 0);
})();
