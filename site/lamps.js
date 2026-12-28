export const LAMPS = [
  { id: 'amber', name: 'Globo ámbar', price: 312000, size: '30 cm de diámetro, 2,4 kg', dim: '30 cm', glass: '#c97a08', say: 'De cerca se le ven las vetas, como el sol en el fondo de una pileta.', day: 'Con el sol de la tarde tiñe la pared de miel.' },
  { id: 'green', name: 'Achatada verde botella', price: 298000, size: '34 × 24 cm, 2,1 kg', dim: '34 × 24 cm', glass: '#2c7d1c', say: 'Está llena de burbujas. Cada una es un redondel de luz.', day: 'De día se ven las burbujas que quedaron adentro.' },
  { id: 'cobalt', name: 'Campana cobalto', price: 345000, size: '38 cm de boca, 2,9 kg', dim: '38 cm de boca', glass: '#1b3fd6', say: 'Sobre la mesa da luz blanca. El azul queda para las paredes.', day: 'De día es la más azul de la casa.' },
  { id: 'ruby', name: 'Globo rubí torcido', price: 338000, size: '28 cm de diámetro, 2,2 kg', dim: '28 cm', glass: '#c0121c', say: 'Tiñe la pared de rojo. No es para leer.', day: 'Con sol, hasta la sombra es roja.' },
  { id: 'clear', name: 'Gota transparente', price: 264000, size: '20 × 42 cm, 1,8 kg', dim: '20 × 42 cm', glass: '#8d877c', say: 'Es la que más ilumina. Alcanza sola para un living.', day: 'De día casi no se ve. Lo que se ve es su sombra rayada.' },
  { id: 'smoke', name: 'Cilindro ahumado', price: 276000, size: '14 × 46 cm, 1,9 kg', dim: '14 × 46 cm', glass: '#80592f', say: 'La luz más baja de las seis, para trabajar cerca.', day: 'Tiene a la vista los golpes de la pinza.' },
];

/* Where each lamp is in its photograph, and its shadow in the drawing of it (1254 px square); cm is the lamp's real size along `unit`. */
export const SHAPE = {
  amber: { c: [341, 501], cx: 344, unit: 474, cm: 30, low: 740 },
  green: { c: [340, 591], cx: 336, unit: 520, cm: 34, low: 772 },
  clear: { c: [343, 640], cx: 343, unit: 560, cm: 37, low: 897 },
  cobalt: { c: [384, 539], cx: 381, unit: 560, cm: 35, low: 734 },
  ruby: { c: [357, 572], cx: 357, unit: 452, cm: 28, low: 800 },
  smoke: { c: [347, 648], cx: 346, unit: 600, cm: 42, low: 975 },
};

/* The lit windows on the façade photograph (1536 × 2048, its upper quarter open sky), and the cell of the façade each one lights. */
export const WINS = [
  { id: 'amber', box: [419, 975, 551, 1180], cell: 0 },
  { id: 'green', box: [706, 1000, 845, 1198], cell: 1 },
  { id: 'ruby', box: [998, 1026, 1133, 1225], cell: 2 },
  { id: 'cobalt', box: [392, 1265, 557, 1547], cell: 3 },
  { id: 'clear', box: [707, 1290, 867, 1565], cell: 4 },
  { id: 'smoke', box: [1008, 1314, 1170, 1590], cell: 5 },
];

/* The places. `lamp` is where the glass is (the next place opens from it), `f` the focus of the frame, `m` the focus on a narrow screen
   from the start to the end of the shot, `fit` how much of a narrow screen's height the picture takes, `close` where its lamp's own closer photograph lies on the picture (1536 × 1024), `wave` the stretch of wall whose light moves */
export const PLACES = [
  { id: 'amber', lamp: [.694, .275, .062], close: [784, 94, 564, 376], f: [.5, .4], m: [[.6, .5], [.56, .5]], fit: .74, wave: [0, 0, 0, 0], hold: .85 },
  { id: 'green', lamp: [.253, .594, .168], close: [0, 341, 800, 533], f: [.5, .5], m: [[.25, .5], [.3, .5]], fit: .74, wave: [0, 0, 0, 0], hold: .85 },
  { id: 'cobalt', lamp: [.71, .262, .114], close: [771, 48, 640, 427], f: [.5, .4], m: [[.703, .5], [.68, .5]], fit: .84, wave: [0, 0, 0, 0], hold: .85 },
  { id: 'ruby', lamp: [.842, .364, .051], close: [1128, 264, 330, 220], f: [.6, .4], m: [[.8, .5], [.74, .5]], wave: [0, 0, 0, 0], hold: .85 },
  { id: 'clear', lamp: [.388, .53, .095], close: [146, 240, 900, 600], f: [.45, .5], m: [[.377, .5], [.3, .5]], fit: .8, wave: [0, 0, 0, 0], hold: .85 },
  { id: 'smoke', lamp: [.821, .4, .055], close: [1034, 205, 454, 303], f: [.5, .46], m: [[.79, .5], [.6, .5]], fit: .88, wave: [0, 0, 0, 0], hold: .85 },
];
