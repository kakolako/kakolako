// Sve fotografije s kramah.hr, redoslijedom kojim su bile u galerijama.
// file = izvorna datoteka, name = novo ime (bez nastavka), alt = opis za čitače zaslona i tražilice.

export const radna = [
  { file: 'Bar', name: 'radna-odjeca-b-restaurant-bar', client: 'B-restaurant&bar', place: 'Ljubljana', alt: 'Konobarica i konobar u pregačama s motivom lišća i smeđim detaljima na krovnoj terasi iznad grada' },
  { file: 'Monin', name: 'radna-odjeca-monin-croatia', client: 'Monin Croatia', place: '', alt: 'Barmen u pregači s uzorkom limuna i vezenim logotipom Monin' },
  { file: 'Colonna_FRONT', name: 'radna-odjeca-colonna-zadar', client: 'Colonna', place: 'Zadar', alt: 'Crna košulja s narančastim vezom na leđima ispred bara Colonna' },
  { file: 'Jedan', name: 'radna-odjeca-pelegrini-konobar', client: 'Pelegrini', place: 'Šibenik', alt: 'Konobar u bijeloj košulji, leptir-mašni i tamnoj pregači' },
  { file: 'Dvoje', name: 'radna-odjeca-pelegrini-tim', client: 'Pelegrini', place: 'Šibenik', alt: 'Dvoje djelatnika u tamnim uniformama u kamenom dvorištu' },
  { file: 'Roxanich', name: 'radna-odjeca-roxanich-motovun', client: 'Roxanich', place: 'Motovun', alt: 'Kuhar u bijeloj bluzi s vezenim logotipom Roxanich i prugastoj pregači' },
  { file: 'ComeToMama', name: 'radna-odjeca-come-to-mama', client: 'Come To Mama', place: 'Zagreb', alt: 'Višebojni strojni vez logotipa Come To Mama na crnoj tkanini' },
  { file: 'MonPerin', name: 'radna-odjeca-mon-perin-bale', client: 'Mon Perin', place: 'Bale', alt: 'Tamnoplavi vez logotipa Mon Perin na svijetloj tkanini' },
  { file: 'mikks', name: 'radna-odjeca-mikks-drinks', client: 'Mikks Drinks', place: '', alt: 'Četiri člana tima u crnim košuljama s tropskim uzorkom na sajamskom štandu' },
  { file: 'Paragon', name: 'radna-odjeca-paragon-cordial', client: 'Paragon Cordial', place: '', alt: 'Barmen u crnoj pregači s logotipom Paragon i smeđim naramenicama' },
];

const J = {
  1: 'Vez logotipa Liberty Living na bež jastučnici',
  2: 'Natkriveni ležaj uz bazen s jastucima i zavjesama od platna',
  3: 'Složeni jastuci za sjedenje u tirkiznoj, sivoj i zelenoj tkanini',
  4: 'Četiri ukrasna jastuka u boji cigle, neba, masline i senfa na klupi',
  5: 'Ukrasni jastuci s uzorkom lišća u žutoj i koraljnoj boji',
  6: 'Jastuci s velikim motivom lista u narančastoj i žutozelenoj boji',
  7: 'Prugasti jastuci na drvenim stolicama uz postavljen stol na terasi',
  8: 'Smeđi jastuci za sjedenje s KRAMAH etiketama',
  9: 'Zeleni jastuci s ušivenom KRAMAH etiketom',
  10: 'Vez logotipa Inka na tkanini s uzorkom lišća',
  11: 'Debeli jastuci za sjedenje s ručkama u boji cigle',
  12: 'Prugaste presvlake na stolicama na terasi s pogledom na more',
  13: 'Jastuci na foteljama u prostranom predvorju',
  14: 'Okrugli jastuk za sjedenje s vezenim logotipom Dežman bar',
  15: 'Crni jastuci sa zlatnim rubom i logotipom Golden Haven',
  16: 'Sivi jastuci za sjedenje i naslon s logotipom Römerquelle',
  17: 'Žuti ukrasni jastuk s KRAMAH etiketom na sivoj sofi',
};
export const jastuci = [1, 2, 4, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 5]
  .map((n) => ({ file: `Jastuk_${n}-1`, name: `jastuci-po-mjeri-${String(n).padStart(2, '0')}`, alt: J[n] }));

const Z = {
  1: 'Prozirne zavjese preko dvije etaže u dnevnom boravku s galerijom',
  2: 'Bijele zavjese na visokim prozorima otvorenog prostora s galerijom',
  3: 'Prozirna zavjesa i sivi dekor iza kutne garniture',
  4: 'Sive zavjese u blagovaonici s mramornim uzorkom',
  5: 'Lagane bijele zavjese na kutnim prozorima spavaće sobe',
  6: 'Nabori svijetle zavjese na stropnoj vodilici',
  7: 'Sivi dekor i prozirna zavjesa u sobi s drvenim gredama',
  8: 'Siva zavjesa u hotelskoj sobi zelenih zidova',
  9: 'Platnena sjenila ispletena između greda pergole',
  10: 'Bijeli plise na kupaonskom prozoru',
  11: 'Svijetle zavjese duž cijelog zida dnevnog boravka',
  12: 'Pješčane zavjese s rasvjetom u stropu blagovaonice',
  13: 'Prozirna bijela zavjesa preko staklene stijene',
  14: 'Bež zavjese uz krevet sa zelenim uzglavljem',
  15: 'Ljubičaste zavjese u dvorani za sastanke',
  16: 'Tamnozeleni dekor i prozirna zavjesa u spavaćoj sobi',
  17: 'Bijele zavjese od stropa do poda uz kutak za čitanje',
  18: 'Svijetle zavjese na metalnoj šipki uz stol',
  19: 'Bijele zavjese u kućnom uredu',
  20: 'Rolo sjenila na staklenoj stijeni kafića',
  21: 'Rolo sjenila i zavjese na natkrivenoj terasi restorana',
  22: 'Sivi dekor i prozirna zavjesa u odrazu ogledala',
  23: 'Sive zavjese na balkonskim vratima dnevnog boravka',
};
export const zavjese = Array.from({ length: 23 }, (_, i) => i + 1)
  .map((n) => ({ file: `Zavjese_${n}`, name: `zavjese-po-mjeri-${String(n).padStart(2, '0')}`, alt: Z[n] }));

const P = {
  1: 'Boca, čaša i privjesak s logotipom Luke Ploče',
  2: 'Staklene boce i naljepnice s logotipom Točkica',
  3: 'Zelene čaše za kavu Four Wheel Coffee Roasters',
  4: 'Platnena torba s logotipom Luke Ploče',
  5: 'Preša za tisak i crna majica s natpisom Save water drink Negroni',
  6: 'Zelena kapa s vezenim logotipima',
  7: 'Žuti natpis Fashion.hr na crnoj tkanini',
  8: 'Ležaljka od drva i zelenog platna s logotipom Four Wheel',
  9: 'Kišobran s logotipom Olea Trail',
  10: "Zelena majica s motivom Zagreb's Hot Summer MilkJam",
  11: 'Tkane narukvice Pink Wing u tri boje',
  12: 'Tamnosivi ručnici s vezenim logotipima',
  13: 'Naslagane platnene torbe Origin Matters',
  14: 'Složene crne majice s crvenim natpisom Mars Ovca',
  15: 'Crni kišobran s natpisom Range Rover',
  16: 'Narančasta platnena torba s motivom MilkJam',
  17: 'Set promotivnih proizvoda MilkJam: majice, šalice i nagrade',
  18: 'Crna torba s tiskom Monin Brand Ambassador',
  19: 'Crne kape s prišivkom Copy Taste',
  20: 'Crne platnene torbe Peaches & Cream',
  21: 'Crne bilježnice Monin Brand Ambassador',
  22: 'Okrugli podmetači s logotipima Paloma Embassy i Three Cents',
  23: 'Brončane torbice s tkanom trakom Fashion.hr',
  24: 'Platnena torba Origin Matters sa žutim ručkama',
  25: 'Velika platnena torba s natpisom Fashion HR',
};
export const promo = Array.from({ length: 25 }, (_, i) => i + 1)
  .map((n) => ({ file: `Promo_${n}`, name: `promo-materijali-${String(n).padStart(2, '0')}`, alt: P[n] }));

export const all = [...radna, ...jastuci, ...zavjese, ...promo];
