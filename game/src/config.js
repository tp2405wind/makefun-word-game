export const FIELD = { width: 1280, height: 720 };
export const RULE = {
  rate: 60,
  seconds: 90,
  goal: 12,
  slots: 8,
  dealCost: 5,
  points: 10,
  fire: 3,
  bonus: 5,
  notice: 132,
  fade: 36,
  fly: 72,
  danger: 15,
  frameCap: 250,
};

export const BEST_KEY = 'wordforge.best';
export const FONT = 'system-ui, sans-serif';
export const COLOR = {
  background: '#141210', panel: '#221d18', border: '#4a3f30',
  text: '#f2ead9', muted: '#a99a80', amber: '#ffb347',
  good: '#8fe08a', bad: '#ff6b5e', tile: '#2e2822',
  tileBorder: '#6b5b45', fresh: '#3a5a3a', forge: '#3a2f22',
  log: '#cbb98f',
};

export const BOARD = {
  hud: 64, progress: 6,
  forge: { x: 100, y: 180, w: 800, h: 140 },
  socket: { w: 190, h: 96 },
  journal: { x: 984, y: 80, w: 280, h: 460 },
  rack: { x: 79, y: 560, w: 112, h: 76, gap: 12, lift: 10 },
  deal: { x: 1071, y: 560, w: 118, h: 76 },
  modalWidth: 700,
};

export const EXAMPLE = 'SUN + LIGHT = SUNLIGHT   ·   LIGHT + SUN = no word';
export const INSTRUCTIONS = [
  'Two word parts go into the forge. One real word comes out.',
  'Click two tiles — or press 1–8 — to fuse them.',
  EXAMPLE + '   ·   Order matters.',
  'Longer words pay more; a miss breaks your chain.',
  'No pair in sight? Press N (or NEW RACK) for fresh parts, minus 5 seconds.',
  'Forge 12 words in 90 seconds to win the round.',
];

export const WORDS = `SUN LIGHT
SUN FLOWER
SUN RISE
SUN SET
SUN BEAM
MOON LIGHT
MOON BEAM
MOON WALK
STAR FISH
STAR SHIP
STAR LIGHT
STAR BURST
RAIN BOW
RAIN FALL
RAIN DROP
WATER FALL
WATER WAY
FOOT BALL
BASE BALL
BASKET BALL
TOOTH BRUSH
TOOTH PASTE
KEY BOARD
BLACK BOARD
WHITE BOARD
BOOK SHELF
BOOK CASE
BED ROOM
BATH ROOM
CLASS ROOM
CUP CAKE
CUP BOARD
JELLY FISH
SEA SHELL
SEA SHORE
SEA GULL
FIRE FLY
FIRE WORK
BUTTER FLY
DRAGON FLY
HONEY BEE
LADY BUG
POP CORN
PAN CAKE
LIGHT HOUSE
HEAD PHONES
HOME WORK
WEEK END
WEEK DAY
AFTER NOON
MID NIGHT
SOME THING
NO THING
ANY ONE
EVERY BODY
PLAY GROUND
SAND BOX
ICE BOX
MAIL BOX
SIDE WALK
CROSS WALK
SKY WALK
DRIVE WAY
DOOR BELL
NEWS PAPER
SCHOOL YARD
WORK SHOP
HAND SHAKE
HAND BAG
FINGER PRINT
EYE BROW
EYE LASH
BACK BONE
BACK PACK
WISH BONE
CHECK POINT
LAND MARK
PASS PORT
SUIT CASE
FLASH LIGHT
SPOT LIGHT
HORSE POWER
EARTH QUAKE
THUNDER STORM
SNOW MAN
SNOW FLAKE
SNOW BALL
ICE BERG`.split('\n').map(line => line.split(' '));
