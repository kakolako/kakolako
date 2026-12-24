# KRAMAH – nova web stranica

Statička stranica: nema servera ni baze, samo datoteke. Sadržaj (tekstovi, 75 fotografija, logotipi, ikone, traka, font)
preuzet je s kramah.hr 24. 12. 2026. Izgled i prijelazi inspirirani su stranicom lusion.co, a sav kod i animacije napisani su za KRAMAH.

## Gdje se što mijenja

| Što | Datoteka |
|---|---|
| E-mail, telefoni, adresa, radno vrijeme, impressum (banka i IBAN) | `content/site.js` |
| Tekstovi naslovnice | `content/home.js` |
| Tekstovi podstranica i kontakta | `content/pages.js` |
| Popis fotografija, imena klijenata i opisi slika | `content/photos.js` |
| Boje, veličine slova, razmaci | `src/styles/main.css` (varijable na vrhu) |

Retci impressuma bez vrijednosti (Banka, IBAN, SWIFT) ne prikazuju se dok se ne upišu.

## Pokretanje i objava

```bash
npm install
npm run dev       # http://localhost:5173, osvježi stranicu nakon spremanja
npm run build     # gotova stranica u mapi dist/
```

Sadržaj mape `dist/` ide na hosting (npr. Cloudflare, gdje je i sadašnja stranica). Adrese stranica iste su kao dosad:
`/`, `/radna-odjeca/`, `/jastuci-i-zavjese-po-mjeri/`, `/promo-materijali/`, `/kontaktiraj-nas/`, `/impressum/`.

`npm run preview` slaže sve stranice u jednu datoteku (`dist-preview/`) za dijeljenje privremenog pregleda.

Nove fotografije: stavi izvornike u jednu mapu, dodaj ih u `content/photos.js` i pokreni `npm run images -- putanja/do/mape`.

## Kako je građeno

- `src/templates/`: HTML svake stranice. Sav tekst je u HTML-u, pa ga tražilice vide i bez skripte.
- `src/page.js`: koreografija jedne stranice (što se događa na kojem dijelu scrolla).
- `src/main.js`: scroll, prijelazi između stranica, izbornik, pokretanje.
- `src/gl/`: WebGL. `hero.js` tkanina s izvezenim znakom, `ribbon.js` traka s natpisom, `images.js` fotografije kao tkanina,
  `threads.js` dvije niti koje se upletu u jednu, `fx.js` zavjesa i tkanje između stranica.
- Ako uređaj nema WebGL, ako je uključeno „smanji animacije” ili skripta ne krene, prikazuje se mirna verzija s istim sadržajem.
- Za provjeru: `?nogl` gasi WebGL, `?dpr=2` zaključava rezoluciju crteža.

Biblioteke: three.js (MIT), Lenis (MIT), GSAP (besplatna standardna licenca), font Outfit (OFL).
