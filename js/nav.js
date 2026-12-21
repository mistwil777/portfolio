// Le menu passe en version claire au-dessus des sections à fond clair.
const nav = document.querySelector('nav'), light = [...document.querySelectorAll('.tone-light')], dark = [...document.querySelectorAll('.prev')];
const under = el => { const r = el.getBoundingClientRect(); return r.top <= 34 && r.bottom > 34; };
// les rideaux sombres passent par-dessus le début des sections claires
const upd = () => nav.classList.toggle('light', !dark.some(under) && light.some(under));
addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
// Le nom ramène tout en haut de la page, sans laisser de « # » dans l'adresse.
document.querySelector('nav .brand').addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', location.pathname + location.search);
});
