/**
 * Piping and instrumentation symbols (`../symbols.mjs` gathers every set; its header says what a symbol is and how it is drawn).
 *
 * ANSI/ISA-5.1-2009 defines the instruments (bubble, bubble in a square, hexagon, diamond in a square, each with its
 * location line), the valve bodies, actuators and flow elements; each of those says (ISA 5.1). ISA 5.1 leaves process
 * equipment and fittings to practice: those are drawn as P&ID legends draw them and say (P&ID practice).
 * An `actuator-*` is drawn on a valve body by the P&ID kind, its stem's foot at the body's middle (pin: its signal).
 * `nozzles`, on equipment and connectors: for each pin, where its nozzle leaves the outline (null where the pin is on
 * it). The outline `d` leaves the nozzles out: the P&ID kind draws a nozzle only where a line meets its pin.
 */
export const PID_SYMBOLS = {
  valve: { d: 'M10 25L50 50L10 75Z M90 25L50 50L90 75Z', pins: [[10, 50], [90, 50]], about: 'valve, generic: the two-way body, two triangles tip to tip (ISA 5.1)' },
  'gate-valve': { d: 'M0 50H38M62 50H100M38 30V70M62 30V70M50 10V70', pins: [[0, 50], [100, 50]], about: 'gate valve: its flanged ends, the gate a bar standing up between them, as Kuphaldt draws it (ISA 5.1)' },
  'globe-valve': {
    d: 'M10 25L50 50L10 75ZM10 25L10 75L50 50ZM90 25L50 50L90 75ZM90 25L90 75L50 50ZM42 50A8 8 0 1 1 58 50A8 8 0 1 1 42 50Z',
    fill: true, pins: [[10, 50], [90, 50]], about: 'globe valve: the two-way body with a dot (ISA 5.1)',
  },
  'ball-valve': { d: 'M10 25L50 50L10 75ZM90 25L50 50L90 75ZM38 50A12 12 0 1 1 62 50A12 12 0 1 1 38 50Z', pins: [[10, 50], [90, 50]], about: 'ball valve (ISA 5.1)' },
  'check-valve': { d: 'M10 50H20M20 30V70M80 30V70M80 50H90M20 30L80 70M34 16H60M68 16L58 11V21Z', fill: true, pins: [[10, 50], [90, 50]], about: 'check valve, generic: flow left to right, as its arrow shows (ISA 5.1)' },
  'butterfly-valve': { d: 'M15 25V75M85 25V75M32 72L68 28M44 50A6 6 0 1 1 56 50A6 6 0 1 1 44 50Z', fill: true, pins: [[15, 50], [85, 50]], about: 'butterfly valve (ISA 5.1)' },
  'plug-valve': { d: 'M10 50H22M22 30V70M78 30V70M78 50H90M22 34Q50 22 78 34M22 66Q50 78 78 66M40 29L44 71M60 29L56 71', pins: [[10, 50], [90, 50]], about: 'plug valve (ISA 5.1)' },
  'needle-valve': {
    d: 'M10 25L50 50L10 75ZM10 25L10 75L50 50ZM90 25L50 50L90 75ZM90 25L90 75L50 50ZM41 26H59L50 46Z',
    fill: true, pins: [[10, 50], [90, 50]], about: 'needle valve: the two-way body with its needle (P&ID practice)',
  },
  'angle-valve': { d: 'M10 25L50 50L10 75ZM25 90L50 50L75 90Z', pins: [[10, 50], [50, 90]], about: 'angle valve (ISA 5.1): pins side, bottom' },
  'three-way-valve': { d: 'M10 25L50 50L10 75ZM90 25L50 50L90 75ZM25 90L50 50L75 90Z', pins: [[10, 50], [90, 50], [50, 90]], about: 'three-way valve (ISA 5.1): pins left, right, bottom' },
  'diaphragm-valve': { d: 'M10 50H20M20 30H80V70H20ZM20 70L50 30L80 70M80 50H90', pins: [[10, 50], [90, 50]], about: 'diaphragm valve: its body over the weir (ISA 5.1)' },
  'control-valve': {
    d: 'M10 60L50 80L10 100ZM90 60L50 80L90 100ZM50 80V40M25 40A25 25 0 0 1 75 40Z',
    pins: [[10, 80], [90, 80], [50, 15]], about: 'control valve: the two-way body with a diaphragm actuator (ISA 5.1): pins inlet, outlet, actuator',
  },
  'solenoid-valve': {
    d: 'M10 60L50 80L10 100ZM90 60L50 80L90 100ZM50 80V44M34 14H66V44H34ZM58 20C58 15.5 42 15.5 42 22C42 28 58 28 58 35C58 41.5 42 41.5 42 37',
    pins: [[10, 80], [90, 80], [50, 14]], about: 'solenoid valve: the two-way body with a solenoid actuator (ISA 5.1): pins inlet, outlet, actuator',
  },
  'relief-valve': { d: 'M35 100L50 64L65 100ZM86 49L50 64L86 79ZM86 64H100M50 64V54L38 50L62 42L38 34L62 26L50 22', pins: [[50, 100], [100, 64]], about: 'pressure relief or safety valve, spring loaded (ISA 5.1): pins inlet (bottom), outlet' },
  'actuator-diaphragm': { d: 'M10 45A40 40 0 0 1 90 45ZM50 45V100', pins: [[50, 5]], about: 'diaphragm actuator, its stem down to the valve (ISA 5.1)' },
  'actuator-piston': { d: 'M20 8H80V48H20ZM20 24H80M50 24V100', pins: [[50, 8]], about: 'piston actuator: cylinder and piston (ISA 5.1)' },
  'actuator-motor': { d: 'M22 30A28 28 0 1 1 78 30A28 28 0 1 1 22 30ZM39 41V19L50 33L61 19V41M50 58V100', pins: [[50, 2]], about: 'electric motor actuator: M in a circle (ISA 5.1)' },
  'actuator-solenoid': { d: 'M24 6H76V50H24ZM59 17C59 11.5 41 11.5 41 19.5C41 27 59 27 59 35C59 43 41 43 41 38M50 50V100', pins: [[50, 6]], about: 'solenoid actuator: S in a box (ISA 5.1)' },
  'actuator-hand': { d: 'M24 40H76M50 40V100', pins: [[50, 40]], about: 'hand actuator, manual: a handwheel bar (ISA 5.1)' },
  'orifice-plate': { d: 'M0 50H42M58 50H100M42 28V72M58 28V72M50 36V64', pins: [[0, 50], [100, 50]], about: 'orifice plate between flanges, a flow element (ISA 5.1)' },
  venturi: { d: 'M0 50H26M74 50H100M26 28V72M74 28V72M26 28Q50 44 74 28M26 72Q50 56 74 72', pins: [[0, 50], [100, 50]], about: 'venturi tube, a flow element (ISA 5.1)' },
  'magnetic-flowmeter': { d: 'M0 50H28M72 50H100M28 28H72V72H28ZM39 61V39L50 53L61 39V61', pins: [[0, 50], [100, 50]], about: 'magnetic flowmeter, a flow element: M in a box (ISA 5.1)' },
  'y-strainer': { d: 'M0 50H100M30 50L64 84M46 50L72 76M61.5 86.5L74.5 73.5M42 54L46 58M50 62L54 66M58 70L62 74', pins: [[0, 50], [100, 50]], about: 'Y-strainer, its screen in the branch (P&ID practice)' },
  reducer: { d: 'M0 50H28M28 28L72 38V62L28 72ZM72 50H100', pins: [[0, 50], [100, 50]], about: 'concentric reducer, large end left (P&ID practice)' },
  'blind-flange': { d: 'M0 50H64M64 28V72M71 28H79V72H71Z', fill: true, pins: [[0, 50]], about: 'blind flange: the line ends at a flange closed by a blind (P&ID practice)' },
  'off-page': { d: 'M8 30H70L92 50L70 70H8Z', nozzles: [[8, 50], [92, 50]], pins: [[0, 50], [100, 50]], about: 'off-page connector: the line goes on on the drawing it names (P&ID practice): pins in, out' },
  pump: { d: 'M20 55A30 30 0 1 1 80 55A30 30 0 1 1 20 55ZM0 55H20M50 25H100M30 77.4L22 96H78L70 77.4', pins: [[0, 55], [100, 25]], about: 'centrifugal pump (P&ID practice): pins suction, discharge' },
  'pump-pd': { d: 'M30 14H58V46H84V86H30ZM0 70H30M84 70H100M10 64L16 70L10 76M88 64L94 70L88 76', pins: [[0, 70], [100, 70]], about: 'positive-displacement pump (P&ID practice): pins suction, discharge' },
  'pump-gear': {
    d: 'M20 50A30 30 0 1 1 80 50A30 30 0 1 1 20 50ZM30 50A10 10 0 1 1 50 50A10 10 0 1 1 30 50ZM50 50A10 10 0 1 1 70 50A10 10 0 1 1 50 50ZM0 50H20M80 50H100',
    pins: [[0, 50], [100, 50]], about: 'rotary gear pump, positive displacement (P&ID practice): pins suction, discharge',
  },
  compressor: { d: 'M20 50A30 30 0 1 1 80 50A30 30 0 1 1 20 50ZM0 50H20M80 50H100M29.6 28L78.3 40M29.6 72L78.3 60', pins: [[0, 50], [100, 50]], about: 'compressor (P&ID practice): pins suction, discharge' },
  fan: {
    d: 'M22 50A28 28 0 1 1 78 50A28 28 0 1 1 22 50ZM22 50A28 28 0 1 0 78 50A28 28 0 1 0 22 50ZM50 50Q56 40 50 30Q44 40 50 50ZM50 50Q55.7 60.2 67.3 60Q61.7 49.8 50 50ZM50 50Q38.3 49.8 32.7 60Q44.3 60.2 50 50ZM0 50H22M78 50H100',
    fill: true, pins: [[0, 50], [100, 50]], about: 'fan or blower (P&ID practice): pins inlet, outlet',
  },
  turbine: { d: 'M20 38L80 16V84L20 62ZM0 50H20M80 50H100', pins: [[0, 50], [100, 50]], about: 'turbine, widening from its inlet (P&ID practice): pins inlet, exhaust' },
  tank: {
    d: 'M20 30L50 14L80 30V92H20Z', nozzles: [[20, 40], [80, 80], [50, 14], [50, 92]],
    pins: [[0, 40], [100, 80], [50, 0], [50, 100]], about: 'storage tank, atmospheric, cone roof (P&ID practice): pins inlet (left), outlet (right), top, bottom',
  },
  'vessel-vertical': {
    d: 'M25 22A25 14 0 0 1 75 22V78A25 14 0 0 1 25 78ZM25 22H75M25 78H75', nozzles: [[25, 32], [75, 70], [50, 8], [50, 92]],
    pins: [[0, 32], [100, 70], [50, 0], [50, 100]], about: 'pressure vessel, vertical drum with dished heads (P&ID practice): pins inlet (left), outlet (right), top, bottom',
  },
  'vessel-horizontal': {
    d: 'M22 30H78A14 20 0 0 1 78 70H22A14 20 0 0 1 22 30ZM22 30V70M78 30V70', nozzles: [[8, 50], [92, 50], [35, 30], [65, 70]],
    pins: [[0, 50], [100, 50], [35, 0], [65, 100]], about: 'pressure vessel, horizontal drum with dished heads (P&ID practice): pins inlet (left end), outlet (right end), top, bottom',
  },
  column: {
    d: 'M36 14A14 8 0 0 1 64 14V86A14 8 0 0 1 36 86ZM38 24H41.8M44.8 24H48.5M51.5 24H55.3M58.3 24H62M38 33H41.8M44.8 33H48.5M51.5 33H55.3M58.3 33H62M38 42H41.8M44.8 42H48.5M51.5 42H55.3M58.3 42H62M38 58H41.8M44.8 58H48.5M51.5 58H55.3M58.3 58H62M38 67H41.8M44.8 67H48.5M51.5 67H55.3M58.3 67H62M38 76H41.8M44.8 76H48.5M51.5 76H55.3M58.3 76H62',
    nozzles: [[36, 50], [50, 6], [50, 94], [64, 22]], pins: [[0, 50], [50, 0], [50, 100], [100, 22]], about: 'column, a tray tower (P&ID practice): pins feed (left), overhead (top), bottoms, reflux (right)',
  },
  mixer: {
    d: 'M22 30A28 12 0 0 1 78 30V82A28 12 0 0 1 22 82ZM40 2H60V16H40ZM44.5 13V5L50 10L55.5 5V13M50 16V70M36 70A7 3.5 0 1 1 50 70A7 3.5 0 1 1 36 70ZM50 70A7 3.5 0 1 1 64 70A7 3.5 0 1 1 50 70Z',
    nozzles: [[22, 40], [78, 74], null, [50, 94]], pins: [[0, 40], [100, 74], [50, 2], [50, 100]], about: 'agitator or mixer: a vessel stirred by a motor-driven impeller (P&ID practice): pins inlet, outlet, motor (top), bottom',
  },
  'heat-exchanger': {
    d: 'M20 50A30 30 0 1 1 80 50A30 30 0 1 1 20 50ZM20 50H24L32 38L44 62L56 38L68 62L76 50H80', nozzles: [[20, 50], [80, 50], [50, 20], [50, 80]],
    pins: [[0, 50], [100, 50], [50, 0], [50, 100]], about: 'heat exchanger, generic (P&ID practice): pins tube in, tube out, shell top, shell bottom',
  },
  'shell-tube-exchanger': {
    d: 'M14 30H86V70H14ZM26 30V70M74 30V70M26 42H74M26 50H74M26 58H74', nozzles: [[14, 50], [86, 50], [38, 30], [62, 70]],
    pins: [[0, 50], [100, 50], [38, 0], [62, 100]], about: 'shell-and-tube heat exchanger (P&ID practice): pins tube in, tube out, shell in (top), shell out (bottom)',
  },
  'plate-exchanger': {
    d: 'M28 12H72V88H28ZM36.8 12V88M45.6 12V88M54.4 12V88M63.2 12V88M28 20L72 80M72 20L28 80', nozzles: [[28, 20], [72, 80], [72, 20], [28, 80]],
    pins: [[0, 20], [100, 80], [100, 20], [0, 80]], about: 'plate heat exchanger (P&ID practice): pins side A in, side A out, side B in, side B out',
  },
  'air-cooler': {
    d: 'M10 22H90V46H10ZM10 34H16L22 27L30 41L38 27L46 41L54 27L62 41L70 27L78 41L84 34H90M50 46V60M32 64A9 4 0 1 1 50 64A9 4 0 1 1 32 64ZM50 64A9 4 0 1 1 68 64A9 4 0 1 1 50 64ZM50 68V76M40 76H60V94H40ZM44 90V80L50 87L56 80V90M0 34H10M90 34H100',
    pins: [[0, 34], [100, 34]], about: 'air cooler, fin-fan: a tube bundle over a motor-driven fan (P&ID practice): pins in, out',
  },
  filter: { d: 'M0 50H15M15 50L50 15L85 50L50 85ZM85 50H100M50 22V30M50 36V44M50 50V58M50 64V72M50 78V82', pins: [[0, 50], [100, 50]], about: 'filter (P&ID practice)' },
  'instrument': { d: 'M10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50Z', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'discrete instrument (bubble), field mounted (ISA 5.1)' },
  'instrument-panel': { d: 'M10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'discrete instrument (bubble), in the primary location (main control room), accessible to the operator: a line (ISA 5.1)' },
  'instrument-behind': { d: 'M10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10 50H16.5M20.5 50H27M31 50H37.5M41.5 50H48M52 50H58.5M62.5 50H69M73 50H79.5M83.5 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'discrete instrument (bubble), in the primary location, behind the panel (not accessible): a dashed line (ISA 5.1)' },
  'instrument-aux': { d: 'M10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10.2 46H89.8M10.2 54H89.8', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'discrete instrument (bubble), in an auxiliary location, accessible to the operator: a double line (ISA 5.1)' },
  'instrument-aux-behind': { d: 'M10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10.2 46H16.7M20.7 46H27.1M31.1 46H37.6M41.6 46H48M52 46H58.5M62.5 46H68.9M72.9 46H79.4M83.4 46H89.8M10.2 54H16.7M20.7 54H27.1M31.1 54H37.6M41.6 54H48M52 54H58.5M62.5 54H68.9M72.9 54H79.4M83.4 54H89.8', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'discrete instrument (bubble), in an auxiliary location, behind the panel: a double dashed line (ISA 5.1)' },
  'instrument-shared': { d: 'M10 10H90V90H10ZM10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50Z', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'shared display, shared control: DCS (bubble in a square), field mounted (ISA 5.1)' },
  'instrument-shared-panel': { d: 'M10 10H90V90H10ZM10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'shared display, shared control: DCS (bubble in a square), in the primary location (main control room), accessible to the operator: a line (ISA 5.1)' },
  'instrument-shared-behind': { d: 'M10 10H90V90H10ZM10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10 50H16.5M20.5 50H27M31 50H37.5M41.5 50H48M52 50H58.5M62.5 50H69M73 50H79.5M83.5 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'shared display, shared control: DCS (bubble in a square), in the primary location, behind the panel (not accessible): a dashed line (ISA 5.1)' },
  'instrument-shared-aux': { d: 'M10 10H90V90H10ZM10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10.2 46H89.8M10.2 54H89.8', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'shared display, shared control: DCS (bubble in a square), in an auxiliary location, accessible to the operator: a double line (ISA 5.1)' },
  'instrument-shared-aux-behind': { d: 'M10 10H90V90H10ZM10 50A40 40 0 1 1 90 50A40 40 0 1 1 10 50ZM10.2 46H16.7M20.7 46H27.1M31.1 46H37.6M41.6 46H48M52 46H58.5M62.5 46H68.9M72.9 46H79.4M83.4 46H89.8M10.2 54H16.7M20.7 54H27.1M31.1 54H37.6M41.6 54H48M52 54H58.5M62.5 54H68.9M72.9 54H79.4M83.4 54H89.8', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'shared display, shared control: DCS (bubble in a square), in an auxiliary location, behind the panel: a double dashed line (ISA 5.1)' },
  'instrument-computer': { d: 'M10 50L30 15.4H70L90 50L70 84.6H30Z', pins: [[50, 84.6], [50, 15.4], [10, 50], [90, 50]], about: 'computer function (hexagon), field mounted (ISA 5.1)' },
  'instrument-computer-panel': { d: 'M10 50L30 15.4H70L90 50L70 84.6H30ZM10 50H90', pins: [[50, 84.6], [50, 15.4], [10, 50], [90, 50]], about: 'computer function (hexagon), in the primary location (main control room), accessible to the operator: a line (ISA 5.1)' },
  'instrument-computer-behind': { d: 'M10 50L30 15.4H70L90 50L70 84.6H30ZM10 50H16.5M20.5 50H27M31 50H37.5M41.5 50H48M52 50H58.5M62.5 50H69M73 50H79.5M83.5 50H90', pins: [[50, 84.6], [50, 15.4], [10, 50], [90, 50]], about: 'computer function (hexagon), in the primary location, behind the panel (not accessible): a dashed line (ISA 5.1)' },
  'instrument-computer-aux': { d: 'M10 50L30 15.4H70L90 50L70 84.6H30ZM12.3 46H87.7M12.3 54H87.7', pins: [[50, 84.6], [50, 15.4], [10, 50], [90, 50]], about: 'computer function (hexagon), in an auxiliary location, accessible to the operator: a double line (ISA 5.1)' },
  'instrument-computer-aux-behind': { d: 'M10 50L30 15.4H70L90 50L70 84.6H30ZM12.3 46H18.2M22.2 46H28.2M32.2 46H38.1M42.1 46H48M52 46H57.9M61.9 46H67.9M71.9 46H77.8M81.8 46H87.7M12.3 54H18.2M22.2 54H28.2M32.2 54H38.1M42.1 54H48M52 54H57.9M61.9 54H67.9M71.9 54H77.8M81.8 54H87.7', pins: [[50, 84.6], [50, 15.4], [10, 50], [90, 50]], about: 'computer function (hexagon), in an auxiliary location, behind the panel: a double dashed line (ISA 5.1)' },
  'instrument-plc': { d: 'M10 10H90V90H10ZM50 10L90 50L50 90L10 50Z', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'programmable logic control: PLC (diamond in a square), field mounted (ISA 5.1)' },
  'instrument-plc-panel': { d: 'M10 10H90V90H10ZM50 10L90 50L50 90L10 50ZM10 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'programmable logic control: PLC (diamond in a square), in the primary location (main control room), accessible to the operator: a line (ISA 5.1)' },
  'instrument-plc-behind': { d: 'M10 10H90V90H10ZM50 10L90 50L50 90L10 50ZM10 50H16.5M20.5 50H27M31 50H37.5M41.5 50H48M52 50H58.5M62.5 50H69M73 50H79.5M83.5 50H90', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'programmable logic control: PLC (diamond in a square), in the primary location, behind the panel (not accessible): a dashed line (ISA 5.1)' },
  'instrument-plc-aux': { d: 'M10 10H90V90H10ZM50 10L90 50L50 90L10 50ZM14 46H86M14 54H86', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'programmable logic control: PLC (diamond in a square), in an auxiliary location, accessible to the operator: a double line (ISA 5.1)' },
  'instrument-plc-aux-behind': { d: 'M10 10H90V90H10ZM50 10L90 50L50 90L10 50ZM14 46H19.5M23.5 46H29M33 46H38.5M42.5 46H48M52 46H57.5M61.5 46H67M71 46H76.5M80.5 46H86M14 54H19.5M23.5 54H29M33 54H38.5M42.5 54H48M52 54H57.5M61.5 54H67M71 54H76.5M80.5 54H86', pins: [[50, 90], [50, 10], [10, 50], [90, 50]], about: 'programmable logic control: PLC (diamond in a square), in an auxiliary location, behind the panel: a double dashed line (ISA 5.1)' },
};
