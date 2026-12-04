// OYUN KATALOĞU — yeni oyun eklemek için:
// 1) web/oyunlar/<yol>/ klasörünü oluştur (tic-tac-ball/ klasörünü kopyalayıp başlangıç al)
// 2) Aşağıdaki listeye bir kayıt ekle. Kapak: 320×180 viewBox'lı SVG içeriği (isteğe bağlı).
window.OYUNLAR = [
  {
    yol: 'tic-tac-ball',
    ad: { tr: 'Tic-Tac-Ball', en: 'Tic-Tac-Ball', fr: 'Tic-Tac-Ball' },
    ozet: {
      tr: 'Bayrak yarışı ile XOX bir arada. Parkuru vurulmadan bitiren pul kazanır, üçlü yapan takım turu alır.',
      en: 'A relay race meets tic-tac-toe. Finish the course without being hit to win a cone; three in a row takes the round.',
      fr: 'Un relais qui rencontre le morpion. Finir le parcours sans être touché fait gagner une coupelle ; trois alignées gagnent la manche.'
    },
    cipler: {
      tr: ['2 × 12 kişi', '30 × 30 m', '9 tur', 'Karma'],
      en: ['2 × 12 players', '30 × 30 m', '9 rounds', 'Mixed'],
      fr: ['2 × 12 joueurs', '30 × 30 m', '9 manches', 'Mixte']
    },
    kapak: '<g stroke="var(--line)" stroke-width="5" stroke-linecap="round"><line x1="190" y1="30" x2="190" y2="150"/><line x1="230" y1="30" x2="230" y2="150"/><line x1="150" y1="70" x2="270" y2="70"/><line x1="150" y1="110" x2="270" y2="110"/></g>'
      + '<g><circle cx="170" cy="50" r="13" fill="var(--tq)"/><circle cx="210" cy="90" r="13" fill="var(--tq)"/><circle cx="250" cy="130" r="13" fill="var(--tq)"/><circle cx="210" cy="50" r="13" fill="var(--bd)"/><circle cx="250" cy="50" r="13" fill="var(--bd)"/></g>'
      + '<g fill="var(--floor)"><circle cx="170" cy="50" r="4"/><circle cx="210" cy="90" r="4"/><circle cx="250" cy="130" r="4"/><circle cx="210" cy="50" r="4"/><circle cx="250" cy="50" r="4"/></g>'
      + '<line x1="160" y1="40" x2="260" y2="140" stroke="var(--tq)" stroke-width="8" stroke-linecap="round" opacity=".8"/>'
      + '<rect x="30" y="100" width="90" height="44" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="58" cy="122" r="10" fill="var(--tq)" stroke="#fff" stroke-width="3"/><circle cx="80" cy="88" r="7" fill="var(--ball)"/><circle cx="40" cy="45" r="6" fill="var(--or)"/><circle cx="64" cy="45" r="6" fill="var(--or)"/><circle cx="88" cy="45" r="6" fill="var(--or)"/><path d="M30 55q12 12 22 0q12 -12 24 0q12 12 22 0" stroke="var(--ink)" stroke-opacity=".4" stroke-dasharray="4 4" fill="none" stroke-width="2"/>'
  }
];
