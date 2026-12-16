// Projeksiyon (sunum) modu — her oyun sayfasına app.js'ten SONRA eklenir.
// Sahneyi (#stage / svg) tam ekran büyütür; o anki kural adımını büyük yazıyla gösterir,
// ←/→ ile adımlar arasında gezilir, üstte ders süresi sayacı var. /oyunlar/<oyun>/#sunum ile doğrudan açılır.
(() => {
  const M = {
    tr: { ac: 'Projeksiyonda göster', kapat: 'Projeksiyondan çık', adim: (a, b) => `Kural ${a} / ${b}`, onceki: 'Önceki kural', sonraki: 'Sonraki kural', basla: 'Başlat', durdur: 'Durdur', sifirla: 'Sıfırla', arti: 'Bir dakika ekle', eksi: 'Bir dakika azalt', sure: 'Süre', oynat: 'Oynat', dur: 'Durdur' },
    en: { ac: 'Show on projector', kapat: 'Exit projector view', adim: (a, b) => `Rule ${a} / ${b}`, onceki: 'Previous rule', sonraki: 'Next rule', basla: 'Start', durdur: 'Stop', sifirla: 'Reset', arti: 'Add a minute', eksi: 'Remove a minute', sure: 'Timer', oynat: 'Play', dur: 'Pause' },
    fr: { ac: 'Projeter', kapat: 'Quitter la projection', adim: (a, b) => `Règle ${a} / ${b}`, onceki: 'Règle précédente', sonraki: 'Règle suivante', basla: 'Démarrer', durdur: 'Arrêter', sifirla: 'Remettre à zéro', arti: 'Ajouter une minute', eksi: 'Retirer une minute', sure: 'Minuteur', oynat: 'Lecture', dur: 'Pause' }
  };
  const T = k => (M[window.Dil ? Dil.dil : 'tr'] || M.tr)[k];
  const $ = id => document.getElementById(id);
  const steps = $('steps'), field = document.querySelector('.field'), ctrl = document.querySelector('.ctrl');
  if (!steps || !field || !ctrl) return;
  const yer = field.parentNode, sonraki = field.nextSibling; // kapatınca sahneyi yerine koymak için

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sunum-ac';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg><span></span>';
  ctrl.appendChild(btn);

  const k = document.createElement('div');
  k.id = 'sunum'; k.hidden = true; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true');
  k.innerHTML = `<div class="s-ust"><h2 id="sAd"></h2>
    <div class="s-sure" role="group"><button type="button" id="sEksi">−</button><output id="sSure">5:00</output><button type="button" id="sArti">+</button><button type="button" id="sBasla" class="main"></button></div>
    <button type="button" id="sKapat" class="s-kapat">✕</button></div>
    <div class="s-govde"><div class="s-sahne" id="sSahne"></div>
    <div class="s-kural"><div class="s-adim" id="sAdim"></div><h3 id="sBaslik"></h3><p id="sMetin"></p>
    <div class="s-nav"><button type="button" id="sGeri">←</button><span id="sNokta" aria-hidden="true"></span><button type="button" id="sIleri">→</button></div>
    <button type="button" id="sOynat" class="s-oynat"></button></div></div>`;
  document.body.appendChild(k);

  let acik = false, tamEkran = false, kalan = 300, sayac = null, odak = null;
  const lis = () => [...steps.children];
  const simdi = () => Math.max(0, lis().findIndex(li => li.classList.contains('on')));

  function yazilar() {
    btn.querySelector('span').textContent = T('ac');
    $('sKapat').setAttribute('aria-label', T('kapat')); $('sKapat').title = T('kapat');
    $('sGeri').setAttribute('aria-label', T('onceki')); $('sIleri').setAttribute('aria-label', T('sonraki'));
    $('sArti').setAttribute('aria-label', T('arti')); $('sEksi').setAttribute('aria-label', T('eksi'));
    document.querySelector('.s-sure').setAttribute('aria-label', T('sure'));
    $('sBasla').textContent = sayac ? T('durdur') : (kalan ? T('basla') : T('sifirla'));
    $('sOynat').textContent = $('play').textContent;
    $('sAd').textContent = document.title.split(' · ')[0];
    k.setAttribute('aria-label', $('sAd').textContent);
  }
  function guncelle() {
    if (!acik) return;
    const l = lis(), i = simdi(), li = l[i];
    $('sAdim').textContent = T('adim')(i + 1, l.length);
    $('sBaslik').textContent = li ? (li.querySelector('b') || li).textContent : '';
    $('sMetin').textContent = li && li.querySelector('span') ? li.querySelector('span').textContent : '';
    $('sNokta').innerHTML = l.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('');
    $('sGeri').disabled = i === 0; $('sIleri').disabled = i === l.length - 1;
    yazilar();
  }
  const git = d => { const l = lis(), i = Math.max(0, Math.min(l.length - 1, simdi() + d)); if (l[i]) l[i].click(); };

  new MutationObserver(() => (acik ? guncelle() : yazilar())).observe(steps, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(yazilar).observe($('play'), { childList: true, characterData: true, subtree: true });

  function ac() {
    if (acik) return;
    acik = true; odak = document.activeElement;
    $('sSahne').appendChild(field);
    k.hidden = false; document.body.classList.add('sunum-acik');
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => { tamEkran = true; }).catch(() => {});
    guncelle(); window.dispatchEvent(new Event('resize'));
    $('sIleri').focus();
    if (location.hash !== '#sunum') history.replaceState(null, '', location.pathname + location.search + '#sunum');
  }
  function kapat() {
    if (!acik) return;
    acik = false; sureDur();
    yer.insertBefore(field, sonraki);
    k.hidden = true; document.body.classList.remove('sunum-acik');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    tamEkran = false;
    window.dispatchEvent(new Event('resize'));
    if (location.hash === '#sunum') history.replaceState(null, '', location.pathname + location.search);
    (odak && odak.focus ? odak : btn).focus();
  }

  // Süre sayacı
  const sureYaz = () => { $('sSure').textContent = `${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}`; };
  function sureDur() { clearInterval(sayac); sayac = null; yazilar(); }
  function duduk() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [0, .45].forEach(t0 => { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = 2900;
        g.gain.setValueAtTime(.0001, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(.18, a.currentTime + t0 + .02);
        g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + .35); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + .4); });
    } catch (e) {}
  }
  $('sBasla').onclick = () => {
    if (sayac) return sureDur();
    if (!kalan) { kalan = 300; sureYaz(); $('sSure').classList.remove('bitti'); return yazilar(); }
    sayac = setInterval(() => { kalan--; sureYaz(); if (kalan <= 0) { sureDur(); $('sSure').classList.add('bitti'); duduk(); } }, 1000);
    yazilar();
  };
  $('sArti').onclick = () => { kalan = Math.min(5940, kalan + 60); $('sSure').classList.remove('bitti'); sureYaz(); yazilar(); };
  $('sEksi').onclick = () => { kalan = Math.max(sayac ? 1 : 60, kalan - 60); sureYaz(); };

  btn.onclick = ac;
  $('sKapat').onclick = kapat;
  $('sGeri').onclick = () => git(-1);
  $('sIleri').onclick = () => git(1);
  $('sOynat').onclick = () => $('play').click();
  document.addEventListener('keydown', e => {
    if (!acik) return;
    if (e.target.closest && e.target.closest('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); git(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); git(-1); }
    else if (e.key === 'Escape') kapat();
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); $('play').click(); }
  });
  // Esc tam ekrandan çıkarır ama keydown göndermez: tam ekran bitince sunumu da kapat
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && tamEkran && acik) kapat(); });
  window.addEventListener('hashchange', () => { location.hash === '#sunum' ? ac() : kapat(); });

  yazilar();
  if (location.hash === '#sunum') ac();
})();
