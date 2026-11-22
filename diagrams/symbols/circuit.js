/**
 * Circuit and wiring symbols, IEEE 315-1975 with its supplement 315A-1986 (and IEC 60617 where IEEE marks a symbol as
 * IEC's too); logic gates in the distinctive shapes of IEEE 91-1984. `../symbols.mjs` gathers every set; its header
 * says what a symbol is and how it is drawn. Numbers in an `about` (3.9.1, 8.5.4) are the clauses of IEEE 315.
 *
 * Words that belong in a symbol are written by the circuit kind, upright whatever the turn: a meter's letter, a
 * connector's or an IC's pin numbers, a rail's or a net label's name. The flags (grounds, rails, net labels) stand
 * at the pins of their net instead of being wired to, wherever the diagram does not place them itself.
 */
const CIRC_ENVELOPE = 'M19 50A36 36 0 1 1 91 50A36 36 0 1 1 19 50ZM19 50A36 36 0 1 0 91 50A36 36 0 1 0 19 50Z';
const CIRC_ZIGZAG = 'M0 50H20M80 50H100M20 50L25 38L35 62L45 38L55 62L65 38L75 62L80 50L75 62L65 38L55 62L45 38L35 62L25 38L20 50';
const CIRC_DIAGONAL = 'M26 74L68.3 31.7M74 26L65.5 28.9L71.1 34.5Z';
const CIRC_BUBBLE = 'A4.5 4.5 0 1 1 94 50A4.5 4.5 0 1 1 85 50Z';
const CIRC_FEMALE = (ys, r) => ys.map((y) => `M100 ${y}H${50 + r}M${50 + r} ${y}L50 ${y - r}M${50 + r} ${y}L50 ${y + r}`).join('');

export const CIRCUIT_SYMBOLS = {
  resistor: { d: 'M0 50H20L25 38L35 62L45 38L55 62L65 38L75 62L80 50H100', pins: [[0, 50], [100, 50]], about: 'resistor (IEEE 315 2.1.1 zig-zag)' },
  'variable-resistor': { d: `${CIRC_ZIGZAG}${CIRC_DIAGONAL}`, fill: true, pins: [[0, 50], [100, 50]], about: 'variable resistor, rheostat (IEEE 315 2.1.4)' },
  potentiometer: {
    d: `${CIRC_ZIGZAG}M50 0V28M50 37L45 27H55Z`, fill: true, pins: [[0, 50], [100, 50], [50, 0]],
    about: 'potentiometer, resistor with adjustable contact (IEEE 315 2.1.3): pins end, end, wiper (top)'
  },
  capacitor: { d: 'M0 50H44M44 26V74M56 26V74M56 50H100', pins: [[0, 50], [100, 50]], about: 'capacitor (IEEE 315 2.2.1 / IEC 60617)' },
  'capacitor-polarized': { d: 'M0 50H44M44 26V74M64 26Q50 50 64 74M57 50H100M24 31H34M29 26V36', pins: [[0, 50], [100, 50]], about: 'polarized capacitor (IEEE 315 2.2.2 curved plate): pins +, −' },
  'variable-capacitor': { d: `M0 50H44M44 26V74M56 26V74M56 50H100${CIRC_DIAGONAL}`, fill: true, pins: [[0, 50], [100, 50]], about: 'variable capacitor (IEEE 315 2.2.4 / IEC 60617)' },
  inductor: { d: 'M0 50H15A8.75 8.75 0 0 1 32.5 50A8.75 8.75 0 0 1 50 50A8.75 8.75 0 0 1 67.5 50A8.75 8.75 0 0 1 85 50H100', pins: [[0, 50], [100, 50]], about: 'inductor (IEEE 315 6.2 / IEC 60617 loops)' },
  transformer: {
    d: 'M0 20H30M30 20A7.5 7.5 0 0 1 30 35A7.5 7.5 0 0 1 30 50A7.5 7.5 0 0 1 30 65A7.5 7.5 0 0 1 30 80M30 80H0M46 15V85M54 15V85M100 20H70M70 20A7.5 7.5 0 0 0 70 35A7.5 7.5 0 0 0 70 50A7.5 7.5 0 0 0 70 65A7.5 7.5 0 0 0 70 80M70 80H100',
    pins: [[0, 20], [0, 80], [100, 20], [100, 80]], about: 'transformer, magnetic core (IEEE 315 6.4.2.1 / IEC): pins primary top, primary bottom, secondary top, secondary bottom'
  },
  crystal: { d: 'M0 50H32M32 30V70M40 34H60V66H40ZM68 30V70M68 50H100', pins: [[0, 50], [100, 50]], about: 'piezoelectric crystal unit, quartz (IEEE 315 2.10 / IEC)' },
  diode: { d: 'M0 50H35M35 30L65 50L35 70ZM65 30V70M65 50H100', fill: true, pins: [[0, 50], [100, 50]], about: 'diode (IEEE 315 8.5.1 / IEC 60617): pins anode, cathode' },
  led: { d: 'M0 50H35M35 30L65 50L35 70ZM65 30V70M65 50H100M48 26L58.3 15.7M64 10L55.5 12.8L61.2 18.5ZM60 30L70.3 19.7M76 14L67.5 16.8L73.2 22.5Z', fill: true, pins: [[0, 50], [100, 50]], about: 'light-emitting diode (IEEE 315 8.5.4.2 / IEC 60617): pins anode, cathode' },
  zener: { d: 'M0 50H35M35 30L65 50L35 70ZM65 30V70M65 30L57 24M65 70L73 76M65 50H100', fill: true, pins: [[0, 50], [100, 50]], about: 'Zener diode, breakdown diode (IEEE 315 8.5.6 / IEC 60617): pins anode, cathode' },
  schottky: { d: 'M0 50H35M35 30L65 50L35 70ZM65 30V70M65 30H73M73 30V37M65 70H57M57 70V63M65 50H100', fill: true, pins: [[0, 50], [100, 50]], about: 'Schottky diode (IEEE 315A 8.3.5 / IEC): pins anode, cathode' },
  photodiode: {
    d: 'M0 50H35M35 30L65 50L35 70ZM65 30V70M65 50H100M24 12L33.3 21.3M39 27L30.5 24.1L36.1 18.5ZM36 18L45.3 27.3M51 33L42.5 30.1L48.1 24.5Z',
    fill: true, pins: [[0, 50], [100, 50]], about: 'photodiode, photosensitive (IEEE 315 8.5.4.1 / IEC): pins anode, cathode'
  },
  'diode-bridge': {
    d: 'M50 0V15M50 85V100M85 50H100M0 50H15M15 50L50 15M50 15L85 50M85 50L50 85M50 85L15 50M36.7 28.3L33.2 41.7L23.3 31.8ZM41.7 33.2L31.8 23.3M36.7 71.7L23.3 68.2L33.2 58.3ZM31.8 76.7L41.7 66.8M71.7 36.7L58.3 33.2L68.2 23.3ZM66.8 41.7L76.7 31.8M71.7 63.3L68.2 76.7L58.3 66.8ZM76.7 68.2L66.8 58.3M86 38H94M90 34V42M6 38H14',
    fill: true, pins: [[50, 0], [50, 100], [100, 50], [0, 50]], about: 'bridge rectifier (IEEE 315 16.3.3 / IEC, turned so + faces right): pins AC (top), AC (bottom), + (right), − (left)'
  },
  npn: {
    d: `${CIRC_ENVELOPE}M0 50H40M40 30V70M40 40L70 22M70 22V0M40 60L70 78M70 78V100M66 75.6L54 74.2L59.1 65.7Z`,
    fill: true, pins: [[0, 50], [70, 0], [70, 100]], about: 'NPN bipolar transistor (IEEE 315 8.6.2 / IEC 60617): pins base, collector (top), emitter (bottom)'
  },
  pnp: {
    d: `${CIRC_ENVELOPE}M0 50H40M40 30V70M40 60L70 78M70 78V100M40 40L70 22M70 22V0M48 35.2L60 33.8L54.9 25.3Z`,
    fill: true, pins: [[0, 50], [70, 100], [70, 0]], about: 'PNP bipolar transistor (IEEE 315 8.6.1 / IEC 60617): pins base, collector (bottom), emitter (top)'
  },
  phototransistor: {
    d: `${CIRC_ENVELOPE}M40 30V70M40 40L70 22M70 22V0M40 60L70 78M70 78V100M66 75.6L54 74.2L59.1 65.7ZM10 17L27.3 34.3M33 40L24.5 37.1L30.1 31.5ZM10 31L27.3 48.3M33 54L24.5 51.1L30.1 45.5Z`,
    fill: true, pins: [[70, 0], [70, 100]], about: 'phototransistor, NPN, no base lead (IEEE 315 8.5.10 / IEC): pins collector (top), emitter (bottom)'
  },
  nmos: {
    d: `${CIRC_ENVELOPE}M0 50H34M34 28V72M44 24V36M44 44V56M44 64V76M44 30H70M70 30V0M44 70H70M70 70V100M44 50H70M70 50V70M46 50L57 45V55Z`,
    fill: true, pins: [[0, 50], [70, 0], [70, 100]], about: 'N-channel enhancement MOSFET, bulk tied to source (IEEE 315 8.6.10 / IEC 60617): pins gate, drain (top), source (bottom)'
  },
  pmos: {
    d: `${CIRC_ENVELOPE}M0 50H34M34 28V72M44 24V36M44 44V56M44 64V76M44 30H70M70 30V0M44 70H70M70 70V100M44 50H70M70 50V30M57 50L46 45V55Z`,
    fill: true, pins: [[0, 50], [70, 100], [70, 0]], about: 'P-channel enhancement MOSFET, bulk tied to source (IEEE 315 8.6.11 / IEC 60617): pins gate, drain (bottom), source (top)'
  },
  njfet: {
    d: `${CIRC_ENVELOPE}M0 50H44M44 26V74M44 32H70M70 32V0M44 68H70M70 68V100M44 50L33 45V55Z`,
    fill: true, pins: [[0, 50], [70, 0], [70, 100]], about: 'N-channel junction FET (IEEE 315 8.6.10.1 / IEC): pins gate, drain (top), source (bottom)'
  },
  pjfet: {
    d: `${CIRC_ENVELOPE}M0 50H44M44 26V74M44 32H70M70 32V0M44 68H70M70 68V100M33 50L44 45V55Z`,
    fill: true, pins: [[0, 50], [70, 100], [70, 0]], about: 'P-channel junction FET (IEEE 315 8.6.11.1 / IEC): pins gate, drain (bottom), source (top)'
  },
  ground: { d: 'M50 0V50M22 50H78M32 62H68M42 74H58', pins: [[50, 0]], about: 'ground, earth (IEEE 315 3.9.1 / IEC 60617)' },
  'chassis-ground': { d: 'M50 0V45M25 45H75M25 45L15 62M50 45L40 62M75 45L65 62', pins: [[50, 0]], about: 'chassis or frame connection (IEEE 315 3.9.2 / IEC 60617)' },
  'signal-ground': { d: 'M50 0V45M24 45H76L50 70Z', pins: [[50, 0]], about: 'common return, signal ground (IEEE 315 3.9.3.2)' },
  vcc: { d: 'M50 100V45M28 45H72', pins: [[50, 100]], about: 'supply rail VCC: a common connection at a stated potential (IEEE 315 3.9.3.1), its name written over the bar' },
  vdd: { d: 'M50 100V45M28 45H72', pins: [[50, 100]], about: 'supply rail VDD: a common connection at a stated potential (IEEE 315 3.9.3.1), its name written over the bar' },
  'net-label': { d: 'M0 50H50', pins: [[0, 50]], about: 'net label: like-named points are one net, joined with no wire (IEEE 315 3.9.3 common connections), its name written at its end' },
  battery: { d: 'M50 0V32M24 32H76M38 42H62V46H38ZM24 56H76M38 66H62V70H38ZM50 70V100M80 18H90M85 13V23', fill: true, pins: [[50, 0], [50, 100]], about: 'battery of cells, long plate positive (IEEE 315 2.5.3 / IEC 60617): pins + (top), − (bottom)' },
  'dc-source': { d: 'M50 0V100M22 50A28 28 0 1 1 78 50A28 28 0 1 1 22 50ZM80 16H90M85 11V21', pins: [[50, 0], [50, 100]], about: 'ideal voltage source, DC (IEEE 315A 2.18.2 / IEC), + marked (1.6): pins + (top), − (bottom)' },
  'ac-source': { d: 'M50 0V22M50 78V100M22 50A28 28 0 1 1 78 50A28 28 0 1 1 22 50ZM34 50C38 37 46 37 50 50C54 63 62 63 66 50', pins: [[50, 0], [50, 100]], about: 'AC source (IEEE 315 2.7 sine in a circle / IEC 60617)' },
  'current-source': { d: 'M50 0V22M50 78V100M22 50A28 28 0 1 1 78 50A28 28 0 1 1 22 50ZM22 50H78M90 68V32M85 40L90 32L95 40', pins: [[50, 0], [50, 100]], about: 'ideal current source (IEEE 315A 2.18.1 / IEC), arrow (1.7) the way the current leaves: pins out (top), in (bottom)' },
  switch: { d: 'M0 50H26M26 50A4 4 0 1 1 34 50A4 4 0 1 1 26 50M33 48L72 28M66 50A4 4 0 1 1 74 50A4 4 0 1 1 66 50M74 50H100', pins: [[0, 50], [100, 50]], about: 'single-pole single-throw switch, open (IEEE 315 4.6.1 with terminals)' },
  'push-button': { d: 'M0 50H26M26 50A4 4 0 1 1 34 50A4 4 0 1 1 26 50M66 50A4 4 0 1 1 74 50A4 4 0 1 1 66 50M74 50H100M20 38H80M50 38V18M40 18H60', pins: [[0, 50], [100, 50]], about: 'push-button, normally open (IEEE 315 4.7)' },
  spdt: {
    d: 'M0 50H26M26 50A4 4 0 1 1 34 50A4 4 0 1 1 26 50M33 48L69 29M70 25A4 4 0 1 1 78 25A4 4 0 1 1 70 25M78 25H100M70 75A4 4 0 1 1 78 75A4 4 0 1 1 70 75M78 75H100',
    pins: [[0, 50], [100, 25], [100, 75]], about: 'single-pole double-throw switch (IEEE 315 4.6.2 with terminals / IEC 60617 S00230 change-over): pins common, upper, lower'
  },
  dpdt: {
    d: 'M0 25H26.5M26.5 25A3.5 3.5 0 1 1 33.5 25A3.5 3.5 0 1 1 26.5 25M33 23.5L69 11.5M70.5 10A3.5 3.5 0 1 1 77.5 10A3.5 3.5 0 1 1 70.5 10M77.5 10H100M70.5 40A3.5 3.5 0 1 1 77.5 40A3.5 3.5 0 1 1 70.5 40M77.5 40H100M0 75H26.5M26.5 75A3.5 3.5 0 1 1 33.5 75A3.5 3.5 0 1 1 26.5 75M33 73.5L69 61.5M70.5 60A3.5 3.5 0 1 1 77.5 60A3.5 3.5 0 1 1 70.5 60M77.5 60H100M70.5 90A3.5 3.5 0 1 1 77.5 90A3.5 3.5 0 1 1 70.5 90M77.5 90H100M50 22V27M50 32V37M50 42V47M50 52V57M50 62V66',
    pins: [[0, 25], [100, 10], [100, 40], [0, 75], [100, 60], [100, 90]], about: 'double-pole double-throw switch, poles linked (IEEE 315 4.6.2.1): pins common, upper, lower of the first pole, then of the second'
  },
  'relay-coil': { d: 'M0 50H30M30 34H70V66H30ZM70 50H100', pins: [[0, 50], [100, 50]], about: 'relay coil (IEEE 315 4.5 / IEC 60617 S00305 operating device)' },
  'relay-no': { d: 'M0 50H30L66 30M70 50H100', pins: [[0, 50], [100, 50]], about: 'relay contact, normally open: make contact (IEEE 315 4.3.2 / IEC 60617 S00227)' },
  'relay-nc': { d: 'M0 50H30L70 28M100 50H62V26', pins: [[0, 50], [100, 50]], about: 'relay contact, normally closed: break contact (IEEE 315 4.3.1 / IEC 60617 S00229)' },
  fuse: { d: 'M0 50H100M25 38H75V62H25Z', pins: [[0, 50], [100, 50]], about: 'fuse (IEEE 315 9.1 / IEC 60617 S00362)' },
  lamp: { d: 'M0 50H25M75 50H100M25 50A25 25 0 1 1 75 50A25 25 0 1 1 25 50ZM32.3 32.3L67.7 67.7M67.7 32.3L32.3 67.7', pins: [[0, 50], [100, 50]], about: 'lamp, signal lamp, general symbol (IEEE 315A 11.1.1A.1 / IEC 60617 S00965)' },
  voltmeter: { d: 'M0 50H25M75 50H100M25 50A25 25 0 1 1 75 50A25 25 0 1 1 25 50Z', pins: [[0, 50], [100, 50]], about: 'voltmeter (IEEE 315 12.1 / IEC): the meter circle, its V written in it' },
  ammeter: { d: 'M0 50H25M75 50H100M25 50A25 25 0 1 1 75 50A25 25 0 1 1 25 50Z', pins: [[0, 50], [100, 50]], about: 'ammeter (IEEE 315 12.1 / IEC): the meter circle, its A written in it' },
  motor: { d: 'M50 0V22M50 78V100M22 50A28 28 0 1 1 78 50A28 28 0 1 1 22 50ZM38 62V38L50 54L62 38V62', pins: [[50, 0], [50, 100]], about: 'motor (IEEE 315 13.1 / IEC 60617 M in a circle)' },
  'op-amp': { d: 'M20 10L90 50L20 90ZM0 30H20M0 70H20M90 50H100M26 30H36M26 70H36M31 65V75', pins: [[0, 30], [0, 70], [100, 50]], about: 'operational amplifier (IEEE 315 16.2 / IEC 60617 triangle): pins − input, + input, output' },
  'and-gate': { d: 'M0 30H30M0 70H30M30 15H55A35 35 0 0 1 55 85H30ZM90 50H100', pins: [[0, 30], [0, 70], [100, 50]], about: 'AND gate (IEEE 91 distinctive shape): pins input, input, output' },
  'nand-gate': { d: `M0 30H25M0 70H25M25 15H50A35 35 0 0 1 50 85H25ZM85 50${CIRC_BUBBLE}M94 50H100`, pins: [[0, 30], [0, 70], [100, 50]], about: 'NAND gate (IEEE 91 distinctive shape): pins input, input, output' },
  'or-gate': { d: 'M0 30H31M0 70H31M25 15Q42 50 25 85Q70 85 90 50Q70 15 25 15ZM90 50H100', pins: [[0, 30], [0, 70], [100, 50]], about: 'OR gate (IEEE 91 distinctive shape): pins input, input, output' },
  'nor-gate': { d: `M0 30H26M0 70H26M20 15Q37 50 20 85Q65 85 85 50Q65 15 20 15ZM85 50${CIRC_BUBBLE}M94 50H100`, pins: [[0, 30], [0, 70], [100, 50]], about: 'NOR gate (IEEE 91 distinctive shape): pins input, input, output' },
  'xor-gate': { d: 'M0 30H23M0 70H23M17 15Q34 50 17 85M25 15Q42 50 25 85Q70 85 90 50Q70 15 25 15ZM90 50H100', pins: [[0, 30], [0, 70], [100, 50]], about: 'exclusive-OR gate (IEEE 91 distinctive shape): pins input, input, output' },
  'not-gate': { d: 'M0 50H25M25 22L75 50L25 78ZM75 50A4.5 4.5 0 1 1 84 50A4.5 4.5 0 1 1 75 50ZM84 50H100', pins: [[0, 50], [100, 50]], about: 'NOT gate, inverter (IEEE 91 distinctive shape): pins input, output' },
  'schmitt-inverter': {
    d: 'M0 50H25M25 22L75 50L25 78ZM75 50A4.5 4.5 0 1 1 84 50A4.5 4.5 0 1 1 75 50ZM84 50H100M30 58H48V42M36 58V42H54',
    pins: [[0, 50], [100, 50]], about: 'NOT gate with a Schmitt-trigger input, hysteresis drawn inside (IEEE 91 distinctive shape and its qualifying symbol for hysteresis): pins input, output'
  },
  buffer: { d: 'M0 50H25M25 22L80 50L25 78ZM80 50H100', pins: [[0, 50], [100, 50]], about: 'buffer (IEEE 91 distinctive shape): pins input, output' },
  terminal: { d: 'M0 50H42M42 50A8 8 0 1 1 58 50A8 8 0 1 1 42 50Z', pins: [[0, 50]], about: 'terminal, connection point (IEEE 315 5.1 / IEC 60617)' },
  'connector-2': { d: `M30 23H48V77H30Z${CIRC_FEMALE([35, 65], 12)}`, pins: [[100, 35], [100, 65]], about: 'connector, 2 female contacts (IEEE 315 5.3.1 / 5.3.3; each contact two lines at 90°, not an arrowhead, 5.3): pins 1, 2 top to bottom, numbered beside them' },
  'connector-3': { d: `M30 13H48V87H30Z${CIRC_FEMALE([25, 50, 75], 10)}`, pins: [[100, 25], [100, 50], [100, 75]], about: 'connector, 3 female contacts (IEEE 315 5.3.1 / 5.3.3; each contact two lines at 90°, not an arrowhead, 5.3): pins 1–3 top to bottom, numbered beside them' },
  'connector-4': { d: `M30 8H48V92H30Z${CIRC_FEMALE([20, 40, 60, 80], 8)}`, pins: [[100, 20], [100, 40], [100, 60], [100, 80]], about: 'connector, 4 female contacts (IEEE 315 5.3.1 / 5.3.3; each contact two lines at 90°, not an arrowhead, 5.3): pins 1–4 top to bottom, numbered beside them' },
  ic: {
    d: 'M20 10H80V90H20ZM42 10A8 8 0 0 0 58 10M0 20H20M0 40H20M0 60H20M0 80H20M80 20H100M80 40H100M80 60H100M80 80H100',
    pins: [[0, 20], [0, 40], [0, 60], [0, 80], [100, 80], [100, 60], [100, 40], [100, 20]], about: 'integrated circuit, 8 pins (IEC 60617-12 outline): pins 1–4 down the left, 5–8 up the right, numbered beside them'
  },
  antenna: { d: 'M50 100V40M50 40L24 8M50 40L76 8', pins: [[50, 100]], about: 'antenna, general (IEEE 315 2.3.1 / IEC)' },
  speaker: { d: 'M0 38H30M0 62H30M30 28H44V72H30ZM44 28L74 6V94L44 72', pins: [[0, 38], [0, 62]], about: 'loudspeaker (IEEE 315 10.1.3)' },
  microphone: { d: 'M28 28V72M28 50A22 22 0 1 1 72 50A22 22 0 1 1 28 50ZM68.4 38H100M68.4 62H100', pins: [[100, 38], [100, 62]], about: 'microphone (IEEE 315 10.2.1 / IEC)' },
  buzzer: { d: 'M20 60A30 30 0 0 1 80 60ZM30 60V100M70 60V100', pins: [[30, 100], [70, 100]], about: 'buzzer (IEEE 315 10.1.2)' }
};
