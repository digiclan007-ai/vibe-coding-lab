import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initScene } from './scene.js';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis;
if (!reduceMotion) {
  lenis = new Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.085 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-header nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('nav-open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('nav-open'); menu.setAttribute('aria-expanded', 'false');
}));

if (!reduceMotion) {
  gsap.from('.hero-intro > *', { y: 28, opacity: 0, duration: 1, stagger: 0.16, ease: 'power3.out', delay: 0.2 });
  gsap.from('.orbit-card', { scale: 0.82, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'back.out(1.4)', delay: 0.55 });
  gsap.from('.portrait-placeholder', { y: 35, opacity: 0, duration: 1.1, ease: 'power3.out', delay: 0.35 });
  gsap.to('.orbit-system', { rotation: 360, duration: 52, ease: 'none', repeat: -1 });
  gsap.to('.orbit-card', { rotation: -360, duration: 52, ease: 'none', repeat: -1 });
  gsap.utils.toArray('.section-kicker, .about-grid > *, .section-heading > *, .skills-heading > *, .skill-row, .workflow-grid > *, .contact > *').forEach(el => {
    gsap.from(el, { y: 32, opacity: 0, duration: 0.75, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

const pages = [...document.querySelectorAll('.book-page')];
let current = 0;
const count = document.querySelector('#book-count');
const progress = document.querySelector('#book-progress');
const prev = document.querySelector('#prev-page');
const next = document.querySelector('#next-page');
function showPage(index) {
  current = Math.max(0, Math.min(pages.length - 1, index));
  pages.forEach((page, i) => {
    page.classList.toggle('active', i === current);
    page.classList.toggle('before', i < current);
    page.setAttribute('aria-hidden', String(i !== current));
  });
  count.textContent = `0${current + 1} — 0${pages.length}`;
  progress.style.width = `${((current + 1) / pages.length) * 100}%`;
  prev.disabled = current === 0;
  next.disabled = current === pages.length - 1;
}
prev.addEventListener('click', () => showPage(current - 1));
next.addEventListener('click', () => showPage(current + 1));
showPage(0);

if (!reduceMotion && window.matchMedia('(min-width: 701px)').matches) {
  ScrollTrigger.create({
    trigger: '.book-stage',
    start: 'top 18%',
    end: () => '+=' + window.innerHeight * (pages.length - 1),
    pin: true,
    scrub: 0.35,
    anticipatePin: 1,
    onUpdate: self => showPage(Math.round(self.progress * (pages.length - 1)))
  });
} else if (!reduceMotion) {
  ScrollTrigger.create({
    trigger: '.book-stage',
    start: 'top 65%',
    end: 'bottom 35%',
    onEnter: () => showPage(Math.min(current + 1, pages.length - 1)),
    onEnterBack: () => showPage(Math.max(current - 1, 0))
  });
}
window.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, button, a')) return;
  if (e.key === 'ArrowRight') showPage(current + 1);
  if (e.key === 'ArrowLeft') showPage(current - 1);
});
initScene(document.querySelector('#hero-canvas'), reduceMotion);

window.addEventListener('beforeunload', () => {
  ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  lenis?.destroy();
});
