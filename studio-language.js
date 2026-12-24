// Cross-document transitions are for full-page navigation, not embedded previews.
if (self === top && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const navigation = document.createElement('style');
  navigation.textContent = '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
  document.head.append(navigation);
}

const byId = id => document.getElementById(id);
let lang = 'ru';
try { if (localStorage.getItem('sborka-lang') === 'en') lang = 'en'; } catch {}
const copy = (ru, en) => lang === 'en' ? en : ru;
const translated = [...document.querySelectorAll('[data-en],[data-label-en],[data-ph-en]')].map(el => {
  const prop = el.dataset.en ? 'textContent' : el.dataset.phEn ? 'placeholder' : 'ariaLabel';
  const english = el.dataset.en || el.dataset.phEn || el.dataset.labelEn;
  return { el, prop, ru: el[prop], en: english };
});
function applyLang() {
  document.documentElement.lang = lang;
  for (const {el, prop, ru, en} of translated) el[prop] = copy(ru, en);
  byId('langToggle').ariaLabel = copy('Switch to English', 'Переключить на русский');
  document.dispatchEvent(new Event('studio-language'));
}
byId('langToggle').addEventListener('click', () => {
  lang = copy('en', 'ru');
  try { localStorage.setItem('sborka-lang', lang); } catch {}
  applyLang();
});

applyLang();
