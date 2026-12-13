// Ortak dil seçici: ?lang= > localStorage > tarayıcı dili > tr
// Sayfa: Dil.basla(METIN, yenidenCiz). METIN = {tr:{...},en:{...},fr:{...}}
// [data-t="anahtar"] → textContent, [data-tl="anahtar"] → dizi ise <li> listesi.
window.Dil = (() => {
  const D = ['tr', 'en', 'fr'];
  let l = new URLSearchParams(location.search).get('lang');
  if (D.includes(l)) { try { localStorage.setItem('oyunlar-dil', l); } catch (e) {} } // ?lang= (ör. /games → en) oyun sayfalarında da sürsün
  else { try { l = localStorage.getItem('oyunlar-dil'); } catch (e) {} }
  if (!D.includes(l)) { const n = (navigator.language || 'tr').slice(0, 2).toLowerCase(); l = D.includes(n) ? n : 'tr'; }
  let M = { tr: {}, en: {}, fr: {} }, cb = () => {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = k => (M[l] && M[l][k] != null ? M[l][k] : (M.tr[k] != null ? M.tr[k] : k));
  function uygula() {
    document.documentElement.lang = l;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    document.querySelectorAll('[data-tl]').forEach(e => { const v = t(e.dataset.tl); if (Array.isArray(v)) e.innerHTML = v.map(x => `<li>${esc(x)}</li>`).join(''); });
    if (M.tr.sekme) document.title = t('sekme');
    const md = document.querySelector('meta[name=description]'); if (md && M.tr.aciklama) md.content = t('aciklama');
    const s = document.getElementById('dil');
    if (s) { s.setAttribute('aria-label', { tr: 'Dil', en: 'Language', fr: 'Langue' }[l]); s.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === l)); }
    cb(l);
  }
  function sec(x) {
    l = x;
    try { localStorage.setItem('oyunlar-dil', x); } catch (e) {}
    try { const u = new URL(location.href); u.searchParams.set('lang', x); history.replaceState(null, '', u); } catch (e) {}
    uygula();
  }
  function basla(m, f) {
    M = m; cb = f || cb;
    const s = document.getElementById('dil');
    if (s) {
      s.innerHTML = D.map(d => `<button type="button" data-d="${d}" lang="${d}">${d.toUpperCase()}</button>`).join('');
      s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) sec(b.dataset.d); });
    }
    uygula();
  }
  return { basla, t, esc, get dil() { return l; } };
})();
