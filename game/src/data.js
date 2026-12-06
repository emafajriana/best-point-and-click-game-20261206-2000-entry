// data.js — Pulau Karang itself: 8 scenes, 21 hotspots, 19 combinations,
// 22 feats, and every line of dialogue. DOM-free: the logic test imports it.
export const GAME_TITLE = 'The Last Light of Pulau Karang';
export const GAME_SUBTITLE = '8 scenes · 21 clues · 19 combinations · 22 feats';

export const SCENES = {
  jetty: {
    id: 'jetty', name: 'The Jetty', beat: 1,
    blurb: 'You step off the supply boat onto wet planks. The lighthouse stands dark against a bruised sky.',
    sky: ['#2b3a5e', '#7a5a6e', '#c97e4e'],
    sea: '#274b63', ground: '#5a4632',
    exits: [
      { label: 'Beach path', to: 'beach', x: 980, y: 520 },
    ],
    hotspots: [
      { id: 'tide-chart', name: 'Tide chart', x: 180, y: 300, r: 46,
        examine: 'A tide chart nailed to the jetty post, inked in Pak Darma’s hand: “High tide 03:40. Reef awash after. MV Cahaya due past the point at dawn.”',
        take: 'tide-chart' },
      { id: 'mooring-rope', name: 'Mooring rope', x: 420, y: 470, r: 44,
        examine: 'A coil of mooring rope, salt-stiff but sound. A keeper never leaves rope behind.',
        take: 'rope' },
      { id: 'beached-rowboat', name: 'Beached rowboat', x: 760, y: 520, r: 60,
        examine: 'The supply boat’s dinghy, hauled up and turned over. Its oar is missing; the sea took it last week, says the note tucked under the thwart.' },
    ],
  },
  beach: {
    id: 'beach', name: 'Beach & Reef', beat: 2,
    blurb: 'Black sand, white surf, and the reef grinning through the waves. Something wrecked here not long ago.',
    sky: ['#33415e', '#8a6a72', '#d99a5b'],
    sea: '#1f4a5e', ground: '#3d332a',
    exits: [
      { label: 'Jetty', to: 'jetty', x: 90, y: 520 },
      { label: 'Boat house', to: 'boathouse', x: 1180, y: 500 },
      { label: 'Lighthouse path', to: 'base', x: 640, y: 120 },
    ],
    hotspots: [
      { id: 'wreck-timber', name: 'Wreck timber', x: 300, y: 480, r: 52,
        examine: 'A spar from a wrecked prau, barnacled and split. Wedged beneath it: a rusted boat hook. The reef has been eating ships for a hundred years.',
        take: 'hook' },
      { id: 'tide-pool', name: 'Tide pool', x: 620, y: 560, r: 46,
        examine: 'A tide pool full of darting silver fish and one very patient heron. A gull feather drifts on the surface — the gulls moult here.' },
      { id: 'gulls-nest', name: 'Gulls’ nest', x: 950, y: 300, r: 48,
        examine: 'A gull’s nest in the rocks, lined with string and bottle caps. The gull on it watches you with one amber eye, daring you to come closer.' },
    ],
  },
  base: {
    id: 'base', name: 'Lighthouse Base', beat: 3,
    blurb: 'The tower rises out of the rock like a held breath. Its iron door is shut; the lamp above is dark.',
    sky: ['#2e3a5c', '#6e5468', '#b97a4e'],
    sea: '#22465c', ground: '#4a4038',
    exits: [
      { label: 'Beach', to: 'beach', x: 90, y: 520 },
      { label: 'Cottage', to: 'cottage', x: 1120, y: 520 },
      { label: 'Garden', to: 'garden', x: 640, y: 530 },
      { label: 'Lamp room (stairs)', to: 'lamp', x: 640, y: 300 },
      { label: 'Cellar', to: 'cellar', x: 900, y: 530, locked: 'cellar' },
    ],
    hotspots: [
      { id: 'iron-door', name: 'Iron door', x: 640, y: 420, r: 56,
        examine: 'The tower’s iron door, green with salt. It is unlocked — Pak Darma never locked anything on the island except the cellar.' },
      { id: 'winch', name: 'Lamp winch', x: 380, y: 460, r: 50,
        examine: 'A hand winch that hauls the lamp housing up and down its rails. The chain is slack and the ratchet is seized with rust. It will not turn like this.' },
      { id: 'plaque', name: 'Founder’s plaque', x: 900, y: 380, r: 42,
        examine: '“PULAU KARANG LIGHT — lit 1911. Keepers: Tanuwijaya, Darma, and whoever comes next.” Your name is not on it yet. It waits.' },
    ],
  },
  lamp: {
    id: 'lamp', name: 'The Lamp Room', beat: 4,
    blurb: 'Ninety steps up. The great lens stands cold and grey, filmed with salt. Through the glass, the reef waits in the dark.',
    sky: ['#1f2c4e', '#54455f', '#8a5a4e'],
    sea: '#1c3f52', ground: '#3a3230',
    exits: [
      { label: 'Down the stairs', to: 'base', x: 640, y: 530 },
    ],
    hotspots: [
      { id: 'the-lamp', name: 'The lamp', x: 640, y: 300, r: 70,
        examine: 'The lamp itself: a brass burner, an empty oil reservoir, a wick gone to a stub. It smells of cold kerosene and old storms.' },
      { id: 'lens-prisms', name: 'Lens prisms', x: 420, y: 300, r: 54,
        examine: 'The Fresnel prisms, each one a ring of glass. Salt filmed them grey; a polished lens throws light twenty miles. Unpolished, it throws almost none.' },
      { id: 'crank', name: 'Lens crank', x: 860, y: 360, r: 50,
        examine: 'The crank that turns the lens so the beam sweeps. Its handle is missing — and the shaft is rusted solid in its housing.' },
    ],
  },
  cottage: {
    id: 'cottage', name: 'The Keeper’s Cottage', beat: 5,
    blurb: 'Warm lamplight, the smell of coffee and kerosene. A girl about sixteen looks up from a radio set.',
    sky: ['#3a2c4a', '#6e4a52', '#a06a48'],
    sea: '#2a3f52', ground: '#4a3626',
    exits: [
      { label: 'Lighthouse', to: 'base', x: 640, y: 530 },
    ],
    hotspots: [
      { id: 'logbook', name: 'Logbook', x: 300, y: 340, r: 48,
        examine: 'Pak Darma’s logbook, open at the last page: “Lamp died 02:10. Lens salt-filmed. Crank handle fell down the well — fool. Radio freq 2182. Cahaya due at dawn. If the light fails, warn her on the radio.”',
        take: 'logbook-page' },
      { id: 'radio', name: 'Radio set', x: 640, y: 330, r: 52,
        examine: 'A battered marine radio, its dial set to 2182 kHz. It is dead — the cottage runs off the lighthouse circuit, and the circuit is down.' },
      { id: 'drawer', name: 'Drawer', x: 960, y: 380, r: 46,
        examine: 'The keeper’s drawer: a fresh lamp wick, coiled neat, and a small brass key tagged “CELLAR”. Everything in its place, as always.' },
    ],
  },
  garden: {
    id: 'garden', name: 'Garden & Well', beat: 6,
    blurb: 'A walled garden of chillies and herbs, and the old well — its bucket long gone, its dark water far below.',
    sky: ['#2c3a52', '#5f5a62', '#a87a52'],
    sea: '#23454f', ground: '#3f4a2e',
    exits: [
      { label: 'Lighthouse', to: 'base', x: 640, y: 530 },
    ],
    hotspots: [
      { id: 'well', name: 'The well', x: 420, y: 400, r: 58,
        examine: 'The well is deep and black. Something glints at the bottom — brass, catching the last light. The crank handle, surely. No arm is long enough to reach it.' },
      { id: 'herb-bed', name: 'Herb bed', x: 900, y: 470, r: 48,
        examine: 'Basil, chilli, and lemongrass in tidy rows. Sari grows them for the gulls, she says — the gulls of Pulau Karang will do anything for fresh basil.',
        take: 'herb-bundle' },
    ],
  },
  cellar: {
    id: 'cellar', name: 'The Cellar', beat: 7,
    blurb: 'Stone steps down into cold dark. The air smells of oil and damp. Somewhere in the black, drums stand in rows.',
    sky: ['#14141c', '#1e1e28', '#2a2a34'],
    sea: '#101014', ground: '#26221e',
    dark: true,
    exits: [
      { label: 'Up to the base', to: 'base', x: 640, y: 530 },
    ],
    hotspots: [
      { id: 'oil-drums', name: 'Oil drums', x: 420, y: 420, r: 56,
        examine: 'Rows of kerosene drums, stencilled KEEPERS ONLY. One has a tap and a filler can beside it. Enough oil here to burn the lamp for a month.' },
      { id: 'fuse-box', name: 'Fuse box', x: 880, y: 360, r: 48,
        examine: 'The lighthouse fuse box, its door hanging open. The main fuse is blown black. Beside it, a spare fuse sits in its clip — if you can see well enough to fit it.' },
    ],
  },
  boathouse: {
    id: 'boathouse', name: 'The Boat House', beat: 8,
    blurb: 'Tar, rope, and the smell of the sea. A storm lantern hangs by the door, and the tool bench holds forty years of keepers’ fixes.',
    sky: ['#2a3048', '#54455a', '#8a6248'],
    sea: '#203d4e', ground: '#453a2c',
    exits: [
      { label: 'Beach', to: 'beach', x: 640, y: 530 },
    ],
    hotspots: [
      { id: 'storm-lantern', name: 'Storm lantern', x: 380, y: 340, r: 50,
        examine: 'A storm lantern, its glass smoked but whole. It has a wick and a full tank of its own — it only wants a match.',
        take: 'storm-lantern' },
      { id: 'tool-bench', name: 'Tool bench', x: 900, y: 400, r: 54,
        examine: 'A bench of spanners, a wrench worn smooth, and a drawer of spares. A fuse sits in a tin, and the big wrench hangs on its nail.',
        take: 'wrench' },
    ],
  },
};

export const SCENE_ORDER = ['jetty', 'beach', 'base', 'lamp', 'cottage', 'garden', 'cellar', 'boathouse'];
export const HOTSPOT_COUNT = 21;

// ---- inventory items ----
export const ITEMS = {
  'matches':      { name: 'Matches', icon: '🔥', blurb: 'A box of matches, dry in your coat pocket. A keeper’s first tool.' },
  'lens-cloth':   { name: 'Lens cloth', icon: '🧽', blurb: 'A soft cloth for the prisms. Pak Darma’s rule: never touch the lens bare-handed.' },
  'tide-chart':   { name: 'Tide chart', icon: '🗺️', blurb: 'High tide 03:40. Reef awash after. MV Cahaya due at dawn.' },
  'rope':         { name: 'Mooring rope', icon: '🪢', blurb: 'Salt-stiff mooring rope, sound to the core.' },
  'hook':         { name: 'Boat hook', icon: '🪝', blurb: 'A rusted boat hook, freed from the wreck timber.' },
  'grapple':      { name: 'Rope & hook', icon: '🎣', blurb: 'Rope knotted to the hook: a grapple long enough to fish the well.' },
  'crank-handle': { name: 'Crank handle', icon: '🔧', blurb: 'The missing crank handle, fished out of the well, still dripping.' },
  'herb-bundle':  { name: 'Herb bundle', icon: '🌿', blurb: 'Fresh basil and lemongrass. The gulls of Pulau Karang will do anything for it.' },
  'gull-feather': { name: 'Gull feather', icon: '🪶', blurb: 'A white gull feather, given in thanks. Sari says it means the island trusts you.' },
  'wick':         { name: 'Lamp wick', icon: '🕯️', blurb: 'A fresh lamp wick, coiled neat. The old one burned to a stub.' },
  'cellar-key':   { name: 'Cellar key', icon: '🗝️', blurb: 'A small brass key tagged “CELLAR”.' },
  'logbook-page': { name: 'Logbook page', icon: '📖', blurb: 'Torn from the logbook: “Radio freq 2182. Cahaya due at dawn. Warn her if the light fails.”' },
  'brass-polish': { name: 'Brass polish', icon: '🧴', blurb: 'A tin of brass polish from the tool bench. Salt film does not stand a chance.' },
  'treated-cloth':{ name: 'Treated cloth', icon: '✨', blurb: 'Lens cloth worked with brass polish — ready for the prisms.' },
  'oil-can':      { name: 'Oil can', icon: '🛢️', blurb: 'A filler can of kerosene, drawn from the cellar drums.' },
  'fuse':         { name: 'Spare fuse', icon: '🔌', blurb: 'A spare main fuse from the tool bench. The circuit’s missing tooth.' },
  'wrench':       { name: 'Big wrench', icon: '🔩', blurb: 'A wrench worn smooth by forty years of keepers. It turns what rust holds.' },
  'storm-lantern':{ name: 'Storm lantern', icon: '🏮', blurb: 'A storm lantern with a full tank. It only wants a match.' },
  'lit-lantern':  { name: 'Lit lantern', icon: '💡', blurb: 'The storm lantern, burning steady. The dark steps down to the cellar hold no fear now.' },
};

// ---- 19 combinations / puzzle solutions ----
// Each entry: what combines with what, what it needs first, what it gives.
// kind: 'combine' (two inventory items) or 'use' (item on a hotspot) or 'use-scene' (item in a scene).
export const COMBINATIONS = [
  { id: 'c01', kind: 'combine', a: 'rope', b: 'hook', gives: 'grapple',
    text: 'You knot the rope to the hook. A grapple — long enough to fish the well.' },
  { id: 'c02', kind: 'use', item: 'grapple', hotspot: 'well',
    text: 'You lower the grapple into the well, feel it catch — and haul up the crank handle, dripping and triumphant.' },
  { id: 'c03', kind: 'use', item: 'herb-bundle', hotspot: 'gulls-nest',
    text: 'You offer the basil. The gull snatches it, cocks its head — and drops a white feather at your feet. Friends, then.' },
  { id: 'c04', kind: 'use', item: 'cellar-key', hotspot: 'iron-door',
    needs: { scene: 'base' }, text: 'The brass key turns. The cellar door swings open on stone steps going down into the dark.' },
  { id: 'c05', kind: 'combine', a: 'matches', b: 'storm-lantern', gives: 'lit-lantern',
    text: 'The match flares. The storm lantern catches and burns steady — a small sun in your hand.' },
  { id: 'c06', kind: 'use', item: 'lit-lantern', hotspot: 'oil-drums',
    needs: { scene: 'cellar', lit: true }, text: 'By lantern light you find the tap and fill the can with kerosene. The lamp will drink tonight.' },
  { id: 'c07', kind: 'use', item: 'fuse', hotspot: 'fuse-box',
    needs: { scene: 'cellar', lit: true }, text: 'The spare fuse seats with a click. Somewhere above, the cottage radio hums back to life.' },
  { id: 'c08', kind: 'combine', a: 'lens-cloth', b: 'brass-polish', gives: 'treated-cloth',
    text: 'You work the polish into the cloth until it smells sharp and clean. Ready for the prisms.' },
  { id: 'c09', kind: 'use', item: 'treated-cloth', hotspot: 'lens-prisms',
    text: 'You polish every prism until the salt film is gone and the glass throws back the sky. The lens is ready to carry light.' },
  { id: 'c10', kind: 'use', item: 'oil-can', hotspot: 'the-lamp',
    text: 'You pour kerosene into the reservoir until it brims. The lamp smells of fuel again — alive, almost.' },
  { id: 'c11', kind: 'use', item: 'wick', hotspot: 'the-lamp',
    text: 'You fit the fresh wick and trim it true. The burner is dressed and waiting.' },
  { id: 'c12', kind: 'use', item: 'wrench', hotspot: 'crank',
    text: 'The wrench bites, the rust gives way with a shriek, and the crank shaft turns freely for the first time in weeks.' },
  { id: 'c13', kind: 'use', item: 'crank-handle', hotspot: 'crank',
    needs: { flag: 'crank-freed' }, text: 'The handle seats on the freed shaft. The lens can turn again.' },
  { id: 'c14', kind: 'use', item: 'wrench', hotspot: 'winch',
    text: 'You work the wrench on the winch ratchet until it catches. The lamp housing can rise and fall on its rails again.' },
  { id: 'c15', kind: 'use', item: 'logbook-page', hotspot: 'radio',
    needs: { flag: 'power-restored' }, text: 'You dial 2182 kHz from the logbook page. The radio crackles — the channel is open.' },
  { id: 'c16', kind: 'use', item: 'tide-chart', hotspot: 'logbook',
    text: 'Tide chart against logbook: the reef is awash from 03:40, and Cahaya passes the point at first light. There is no slack left in the night.' },
  { id: 'c17', kind: 'use', item: 'gull-feather', hotspot: 'gulls-nest',
    text: 'You return the feather to the nest. The gull settles, satisfied — the island keeps its bargains.' },
  { id: 'c18', kind: 'use', item: 'grapple', hotspot: 'beached-rowboat',
    text: 'You rig the grapple to the rowboat and haul it down to the water’s edge. If the worst happens tonight, there is a way off the rock.' },
  { id: 'c19', kind: 'use', item: 'matches', hotspot: 'the-lamp',
    needs: { flag: 'lamp-ready' }, final: true,
    text: 'The match touches the wick — and the lamp catches. Light floods the prisms, the beam swings out over the reef, and Pulau Karang shines again.' },
];

// ---- 22 feats ----
export const FEATS = [
  { id: 'first-steps', name: 'First Steps', text: 'Step onto the island.' },
  { id: 'tide-reader', name: 'Tide Reader', text: 'Take the tide chart.' },
  { id: 'wreck-diver', name: 'Wreck Diver', text: 'Free the boat hook from the wreck.' },
  { id: 'gull-friend', name: 'Gull Friend', text: 'Befriend the gull with basil.' },
  { id: 'well-diver', name: 'Well Diver', text: 'Fish the crank handle out of the well.' },
  { id: 'logbook-reader', name: 'Logbook Reader', text: 'Read Pak Darma’s last page.' },
  { id: 'route-scholar', name: 'Route Scholar', text: 'Match the tide chart to the logbook.' },
  { id: 'drawer-raider', name: 'Drawer Raider', text: 'Take the wick and the cellar key.' },
  { id: 'talker', name: 'Talker', text: 'Hear every one of Sari’s lines.' },
  { id: 'night-owl', name: 'Night Owl', text: 'Light the storm lantern.' },
  { id: 'cellar-opener', name: 'Cellar Opener', text: 'Unlock the cellar.' },
  { id: 'oil-baron', name: 'Oil Baron', text: 'Fill the oil can in the dark.' },
  { id: 'power-restored', name: 'Power Restored', text: 'Fit the spare fuse.' },
  { id: 'radio-voice', name: 'Radio Voice', text: 'Raise MV Cahaya on 2182 kHz.' },
  { id: 'lens-polisher', name: 'Lens Polisher', text: 'Polish every prism clean.' },
  { id: 'crank-master', name: 'Crank Master', text: 'Free the crank and fit its handle.' },
  { id: 'winch-wright', name: 'Winch Wright', text: 'Repair the lamp winch.' },
  { id: 'lamp-dresser', name: 'Lamp Dresser', text: 'Fill the lamp and fit the wick.' },
  { id: 'storm-watcher', name: 'Storm Watcher', text: 'Visit all 8 scenes.' },
  { id: 'thorough-keeper', name: 'Thorough Keeper', text: 'Examine all 21 hotspots.' },
  { id: 'speed-keeper', name: 'Speed Keeper', text: 'Light the lamp within 120 actions.' },
  { id: 'dawn-keeper', name: 'Dawn Keeper', text: 'Light the lamp and save MV Cahaya.' },
];

// ---- dialogue: Sari remembers what you did ----
export const SARI_LINES = {
  first: '“You’re the new keeper? Grandad vanished three nights ago. The lamp died, the radio died, and the Cahaya comes past the reef at dawn. So — no pressure.”',
  logbook: '“You read his log? Then you know about the frequency. 2182. He drilled it into me like a prayer. If the light fails, the radio is the ship’s only warning.”',
  wick: '“You took the wick — fine. The lamp matters more than the drawer. Grandad would say the same, then pretend he was angry about it.”',
  feather: '“A gull feather? The island trusts you, then. Grandad said a keeper the gulls trust never loses a ship.”',
  lit: '“Look at it — look! The beam’s sweeping again! Grandad’s light, your hands. He’d have liked you, keeper.”',
};
export const CAPTAIN_LINES = {
  hail: '“MV Cahaya, MV Cahaya, this is Pulau Karang Light. Your reef passage is at first light and my lamp is dark. Hold your course — I am relighting now.”',
  answer: '“Cahaya here. We see your island, Karang — nothing but black water. We will hold off the point until we see your beam. Do not let us down, keeper.”',
  saved: '“Cahaya here — WE SEE IT! Your beam, sweeping the reef! Coming through the passage now, and the whole bridge is cheering your name. Thank you, keeper.”',
};
export const INTRO_LINE = '“The supply boat is already leaving. Behind you: the sea. Ahead: a dark lighthouse, a missing keeper, and a ship due at dawn.”';
