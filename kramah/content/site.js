// Podaci o tvrtki. Mijenjaju se samo ovdje, a pojavljuju se na svim stranicama.
export const site = {
  name: 'KRAMAH',
  legal: 'KRAMAH tekstil d.o.o.',
  tagline: 'Kvaliteta utkana u svaki detalj',
  url: 'https://kramah.hr',
  description: 'KRAMAH tekstil iz Zagreba: radna odjeća, jastuci i zavjese po mjeri te promo materijali. Personalizirana tekstilna rješenja koja spajaju funkcionalnost, kvalitetu i identitet vašeg brenda.',
  email: 'info@kramah.hr',
  people: [
    { name: 'Marijana', phone: '+385 99 2598 969', tel: '+385992598969' },
    { name: 'Kruno', phone: '+385 95 885 0799', tel: '+385958850799' },
  ],
  whatsapp: 'https://wa.me/385958850799',
  instagram: 'https://www.instagram.com/kramah.tekstil/',
  facebook: 'https://www.facebook.com/kramah.net',
  maps: 'https://maps.app.goo.gl/RmWmnzPguSgZiGSd8',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2781.9023804782473!2d15.917058077724919!3d45.79318341142626!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4765d0a68c58caa3%3A0x36860a65f487c0c5!2sKRAMAH%20tekstil%20d.o.o.!5e0!3m2!1shr!2shr!4v1780042948393!5m2!1shr!2shr',
  geo: { lat: 45.7931834, lng: 15.9170581 },
  address: { street: 'Ožujska 6', zip: '10000', city: 'Zagreb' },
  hours: { days: 'Ponedjeljak – Petak', time: '09:00 – 15:00' },
};

// Retci bez vrijednosti (npr. banka i IBAN) ne prikazuju se dok se ne upišu.
export const impressum = [
  ['Naziv', 'KRAMAH TEKSTIL d.o.o.'],
  ['Puni naziv društva', 'KRAMAH TEKSTIL društvo s ograničenom odgovornošću za trgovinu i usluge'],
  ['Sjedište', 'Lukšić gornji 32, 10000 Zagreb, Hrvatska'],
  ['Matični broj subjekta (MBS)', '081193526'],
  ['Osobni identifikacijski broj (OIB)', '72554859320'],
  ['PDV ID broj', 'HR72554859320'],
  ['Direktorica', 'Marijana Krištof'],
  ['Vlasnici', 'Marijana Krištof, član društva<br>Kruno Krištof, član društva'],
  ['Temeljni kapital', '2.500,00 €'],
  ['Nadležni sud', 'Trgovački sud u Zagrebu'],
  ['Banka', ''],
  ['IBAN', ''],
  ['SWIFT (BIC)', ''],
];

// Redoslijed stranica u izborniku i u prijelazu "nastavite listati".
export const nav = [
  { key: 'home', path: '/', label: 'O nama' },
  { key: 'radna', path: '/radna-odjeca/', label: 'Radna odjeća' },
  { key: 'interijer', path: '/jastuci-i-zavjese-po-mjeri/', label: 'Jastuci i zavjese po mjeri', short: 'Jastuci i zavjese' },
  { key: 'promo', path: '/promo-materijali/', label: 'Promo materijali' },
  { key: 'kontakt', path: '/kontaktiraj-nas/', label: 'Kontakt' },
];
