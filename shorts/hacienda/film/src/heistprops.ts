// Hand props for the heist, painted on the card like every other prop: a torch with its beam, the hairspray can, the roll of
// black tape, the jeweller's loupe, a 2003 mobile phone, a crisp packet, a DNA swab. Coordinates are card pixels at the mitten.
type G = CanvasRenderingContext2D;
export function heistProp(g: G, p: string, x: number, y: number, side: 1 | -1, L: string): boolean {
  g.strokeStyle = L; g.lineJoin = 'round'; g.lineCap = 'round';
  switch (p) {
    case 'brush': { // an artist's brush held up: long wooden handle, a brass ferrule, a loaded tip
      g.save(); g.translate(x, y - 4); g.rotate(-side * 0.7);
      g.fillStyle = '#B0743A'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(-4, -8, 8, 62, 4); g.fill(); g.stroke();
      g.fillStyle = '#D8B060'; g.beginPath(); g.roundRect(-4.5, -22, 9, 16, 2); g.fill(); g.stroke();
      g.fillStyle = '#5A3A1E'; g.beginPath(); g.moveTo(-4, -22); g.quadraticCurveTo(0, -46, 4, -22); g.closePath(); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'scraper': { // a palette knife: a wooden handle and a long flat steel blade
      g.save(); g.translate(x, y - 4); g.rotate(-side * 1.2);
      g.fillStyle = '#7A4A26'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(-5, -4, 10, 30, 4); g.fill(); g.stroke();
      g.fillStyle = '#C8CCD4'; g.beginPath(); g.moveTo(-3, -4); g.lineTo(-6, -44); g.quadraticCurveTo(0, -52, 6, -44); g.lineTo(3, -4); g.closePath(); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'flashlight': { // a black Maglite-style torch held out level, lens toward the facing side
      g.save(); g.translate(x, y - 6); g.rotate(-side * 0.12);
      g.fillStyle = '#26262C'; g.lineWidth = 4; g.beginPath(); g.roundRect(-side * 30 - 9, -7, 60, 14, 4); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(side * 22 - 11, -11, 22, 22, 4); g.fill(); g.stroke();
      g.fillStyle = '#FFF4C8'; g.beginPath(); g.ellipse(side * 33, 0, 4, 9, 0, 0, 7); g.fill();
      g.strokeStyle = '#5A5A66'; g.lineWidth = 2; for (let k = -18; k < 10; k += 5) { g.beginPath(); g.moveTo(side * k, -6); g.lineTo(side * k, 6); g.stroke(); }
      g.restore(); return true;
    }
    case 'spray': { // a tall hairspray can, gold cap, nozzle forward
      g.save(); g.translate(x + side * 2, y - 36);
      g.fillStyle = '#C8304A'; g.lineWidth = 4; g.beginPath(); g.roundRect(-12, -20, 24, 64, 5); g.fill(); g.stroke();
      g.fillStyle = '#F2E6C8'; g.fillRect(-10, 2, 20, 16); g.strokeRect(-10, 2, 20, 16);
      g.fillStyle = '#E8C060'; g.beginPath(); g.roundRect(-9, -34, 18, 15, 4); g.fill(); g.stroke();
      g.fillStyle = L; g.fillRect(side > 0 ? 8 : -12, -30, 4, 4);
      g.restore(); return true;
    }
    case 'tape': { // a roll of black gaffer tape with a strip pulled out
      g.save(); g.translate(x + side * 4, y - 20);
      g.fillStyle = '#1C1C22'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#C8B48A'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#26262C'; g.beginPath(); g.moveTo(side * 18, -8); g.lineTo(side * 40, -34); g.lineTo(side * 50, -26); g.lineTo(side * 20, 6); g.closePath(); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'loupe': { // a jeweller's loupe held up to the eye: a black barrel with a glinting lens
      g.save(); g.translate(x + side * 4, y - 22);
      g.fillStyle = '#2A2A30'; g.lineWidth = 4; g.beginPath(); g.roundRect(-11, -14, 22, 26, 5); g.fill(); g.stroke();
      g.fillStyle = '#BFE4FF'; g.beginPath(); g.ellipse(0, -15, 10, 4, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-3, -16, 2, 0, 7); g.fill();
      g.restore(); return true;
    }
    case 'nokia': { // a 2003 candybar mobile, held to the ear side, small green screen
      g.save(); g.translate(x + side * 2, y - 34); g.rotate(side * 0.15);
      g.fillStyle = '#2E3A4E'; g.lineWidth = 4; g.beginPath(); g.roundRect(-12, -30, 24, 60, 9); g.fill(); g.stroke();
      g.fillStyle = '#9ED08A'; g.fillRect(-8, -22, 16, 14);
      g.fillStyle = '#C8D0DC'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.arc(-6 + c * 6, 4 + r * 7, 2.2, 0, 7); g.fill(); }
      g.restore(); return true;
    }
    case 'packet': { // a crisp packet pinched by its corner
      g.save(); g.translate(x + side * 6, y - 8); g.rotate(side * 0.25);
      g.fillStyle = '#E8B020'; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, -4); g.lineTo(18, -4); g.lineTo(16, 44); g.lineTo(-16, 44); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#C8282E'; g.beginPath(); g.ellipse(0, 22, 10, 8, 0, 0, 7); g.fill();
      g.strokeStyle = L; g.lineWidth = 2; for (let k = -16; k < 18; k += 5) { g.beginPath(); g.moveTo(k, -4); g.lineTo(k + 2, 2); g.stroke(); }
      g.restore(); return true;
    }
    case 'swab': { // a long cotton swab, tip up
      g.save(); g.translate(x, y - 10); g.rotate(side * 0.35);
      g.strokeStyle = L; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -60); g.stroke();
      g.strokeStyle = '#F4F0E6'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -60); g.stroke();
      g.fillStyle = '#FBF8F0'; g.lineWidth = 4; g.strokeStyle = L; g.beginPath(); g.ellipse(0, -66, 6, 10, 0, 0, 7); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'keys': { // a ring of brass keys pressed into a tin of wax (the 1943 key impression)
      g.save(); g.translate(x + side * 6, y - 14);
      g.fillStyle = '#5A4A32'; g.lineWidth = 4; g.beginPath(); g.roundRect(-22, 4, 44, 16, 5); g.fill(); g.stroke();
      g.fillStyle = '#E8C66A'; g.beginPath(); g.ellipse(0, 6, 19, 6, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.arc(0, -26, 11, 0, 7); g.stroke();
      g.strokeStyle = '#D8B050'; g.lineWidth = 3; g.beginPath(); g.arc(0, -26, 11, 0, 7); g.stroke();
      for (const [a, c] of [[-0.35, '#D8B050'], [0.25, '#C89A3A']] as [number, string][]) {
        g.save(); g.translate(0, -16); g.rotate(a); g.fillStyle = c; g.strokeStyle = L; g.lineWidth = 3.5;
        g.beginPath(); g.roundRect(-3.5, 0, 7, 24, 2); g.fill(); g.stroke(); g.fillRect(3, 14, 6, 4); g.strokeRect(3, 14, 6, 4); g.restore();
      }
      g.restore(); return true;
    }
    case 'camera': { // a small 1930s rangefinder camera held up to the eye side
      g.save(); g.translate(x + side * 8, y - 22);
      g.fillStyle = '#1E1E22'; g.lineWidth = 4; g.beginPath(); g.roundRect(-28, -14, 56, 28, 6); g.fill(); g.stroke();
      g.fillStyle = '#C8CCD4'; g.beginPath(); g.roundRect(-28, -14, 56, 8, 3); g.fill(); g.stroke();
      g.fillStyle = '#2A2A30'; g.beginPath(); g.arc(side * 4, 3, 11, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#9FC8E8'; g.beginPath(); g.arc(side * 4, 3, 6, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(side * 2, 1, 2, 0, 7); g.fill();
      g.restore(); return true;
    }
    case 'film': { // a small canister of film held out
      g.save(); g.translate(x + side * 4, y - 16);
      g.fillStyle = '#2A2A30'; g.lineWidth = 4; g.beginPath(); g.roundRect(-10, -16, 20, 30, 4); g.fill(); g.stroke();
      g.fillStyle = '#E8C040'; g.fillRect(-8, -6, 16, 10);
      g.fillStyle = '#6A4A2A'; g.beginPath(); g.moveTo(side * 10, -10); g.lineTo(side * 26, -12); g.lineTo(side * 26, 0); g.lineTo(side * 10, 2); g.closePath(); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'fivers': { // a fat fan of large white British five-pound notes (black script, one side printed)
      for (let i = -2; i <= 2; i++) {
        g.save(); g.translate(x, y - 6); g.rotate(i * 0.17 - 0.1 * side);
        g.fillStyle = i % 2 ? '#F4F0E6' : '#FBF8F0'; g.lineWidth = 3.5; g.strokeStyle = L; g.beginPath(); g.rect(-20, -70, 40, 70); g.fill(); g.stroke();
        g.strokeStyle = '#2A2622'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-13, -58 + k * 9); g.lineTo(13 - (k % 2) * 6, -58 + k * 9); g.stroke(); }
        g.restore();
      }
      return true;
    }
    case 'fiver': { // one white fiver held up flat to the light, both mittens' worth wide
      g.save(); g.translate(x - side * 34, y - 30); g.rotate(-0.05 * side);
      g.fillStyle = '#FBF8F0'; g.lineWidth = 4; g.beginPath(); g.rect(-56, -34, 112, 68); g.fill(); g.stroke();
      g.fillStyle = '#2A2622'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 15px "Open Sans", Arial';
      g.fillText('BANK OF ENGLAND', 0, -18); g.font = '900 30px "Open Sans", Arial'; g.fillText('£5', -30, 10);
      g.strokeStyle = '#2A2622'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, 2 + k * 9); g.lineTo(44, 2 + k * 9); g.stroke(); }
      g.restore(); return true;
    }
    case 'lantern': { // a night watchman's hurricane lantern, lit
      g.save(); g.translate(x + side * 2, y);
      g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.arc(0, -6, 12, Math.PI, 0); g.stroke();
      g.fillStyle = '#3A3A36'; g.beginPath(); g.roundRect(-16, -2, 32, 8, 3); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,214,120,0.95)'; g.beginPath(); g.ellipse(0, 22, 14, 18, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#FFF4D0'; g.beginPath(); g.ellipse(0, 24, 4, 8, 0, 0, 7); g.fill();
      g.fillStyle = '#3A3A36'; g.beginPath(); g.roundRect(-16, 38, 32, 8, 3); g.fill(); g.stroke();
      g.restore(); return true;
    }
    case 'jacket': { // the white valet's jacket held up on its hanger
      g.save(); g.translate(x + side * 6, y - 8);
      g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, -4); g.lineTo(0, -16); g.lineTo(22, -4); g.stroke();
      g.fillStyle = '#F4F0E4'; g.beginPath(); g.moveTo(-26, -2); g.lineTo(26, -2); g.lineTo(22, 60); g.lineTo(-22, 60); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#D8A23A'; for (const yy of [16, 32, 48]) for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 8, yy, 3, 0, 7); g.fill(); }
      g.restore(); return true;
    }
    case 'cuffs': { // a pair of steel handcuffs dangling
      g.save(); g.translate(x + side * 4, y + 4);
      g.strokeStyle = L; g.lineWidth = 9; for (const dx of [-12, 12]) { g.beginPath(); g.arc(dx, 18, 11, 0, 7); g.stroke(); }
      g.strokeStyle = '#C8CCD8'; g.lineWidth = 4; for (const dx of [-12, 12]) { g.beginPath(); g.arc(dx, 18, 11, 0, 7); g.stroke(); }
      g.strokeStyle = '#C8CCD8'; g.lineWidth = 3; g.beginPath(); g.moveTo(-2, 10); g.lineTo(2, 10); g.stroke();
      g.restore(); return true;
    }
  }
  return false;
}
