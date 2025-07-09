let c_CANVAS_WIDTH = window.innerWidth - 500;
const c_CANVAS_HEIGHT = window.innerHeight;
const c_GRID_WIDTH = 31;
const c_GRID_HEIGHT = 12;
const c_TRUSTBLOCK_WIDTH = 30;
const c_TRUSTBLOCK_HEIGHT = 30;
const c_PADDING_X = c_TRUSTBLOCK_WIDTH / 2;
const c_PADDING_Y = c_TRUSTBLOCK_HEIGHT / 2;
const c_GRID_CELL_SIZE = (c_TRUSTBLOCK_WIDTH + c_TRUSTBLOCK_HEIGHT + c_PADDING_X + c_PADDING_Y);


const CONFIG = {
	CANVAS_WIDTH: c_CANVAS_WIDTH,
	CANVAS_HEIGHT: c_CANVAS_HEIGHT,
    GRID_WIDTH: c_GRID_WIDTH,
    GRID_HEIGHT: c_GRID_HEIGHT,
	
	PHYSICS_GRAVITY: 0.8,
	
    DROPPER_SPEED: 2,
    DROPPER_WIDTH: 50,
    DROPPER_HEIGHT: 2,
	
	DROPPER_LAUNCH_ANGLE_MIN: 15,
	DROPPER_LAUNCH_ANGLE_MAX: 60,
	DROPPER_LAUNCH_SPEED: 10,
	DROPPER_LAUNCH_SPIN: 0.5,
	DEFAULT_BONDBALLS: 10,
    LAUNCH_COOLDOWN: 100,
	
	BONDBALL_DAMAGE: 3,
	BONDBALL_SPEED_MAX: 10,
	
    BONDBALL_RADIUS: 15,
	BONDBALL_RESTITUTION: 2,
	BONDBALL_FRICTION: 0.1,
	BONDBALL_FRICTION_AIR: 0.01,
	BONDBALL_FRICTION_STATIC: 0.5,
	BONDBALL_SLOP: 0.01,
	BONDBALL_MASS: 1.5,
	
	BONDBALL_NAME_COLOR: 'white',
	BONDBALL_NAME_FONT_SIZE: 18,
	BONDBALL_NAME_FONT_FAMILY: 'Arial',
	BONDBALL_NAME_Y_POSITION: 50,
	BONDBALL_NAME_FRAME_BG_COLOR: 'rgba(0, 0, 0, 0.7)',
	BONDBALL_NAME_FRAME_PADDING: 5,
	
    TRUSTBLOCK_WIDTH: c_TRUSTBLOCK_WIDTH,
    TRUSTBLOCK_HEIGHT: c_TRUSTBLOCK_HEIGHT,
    WEATHER_CHANGE_PROBABILITY: 0.2,
    TRUSTBLOCK_TYPES: {
        NORMAL: { weight: 0.7, restitution: 2, maxHealth: 1, maxHealthGainPerDifficultyLevel: 1, confluenceIncrease: 2, color: '#155a6a', soundWhenDestroyed: 'bep' },
        INCOME: { weight: 0.25, restitution: 3, maxHealth: 3, maxHealthGainPerDifficultyLevel: 2, currencyMin: 10, currencyMax: 20, color: '#278197', soundWhenDestroyed: 'jeng' },
        TREASURE: { weight: 0.05, restitution: 5, maxHealth: 5, maxHealthGainPerDifficultyLevel: 3, currencyMin: 30, currencyMax: 50, color: '#60bac4', soundWhenDestroyed: 'chaling' }
    },
	
	SOUND_TRUSTBLOCK_DAMAGE: 'dk',
	SOUND_BONDBALL_HITTING_BONDBALL: 'kbpch',
	
	PADDING_X: c_PADDING_X,
	PADDING_Y: c_PADDING_Y,
	
	GRID_CELL_SIZE: c_GRID_CELL_SIZE,
	
	SPIRAL_RADIUS: 200,
	
	BONDBALL_FILLSTYLE: '#00ffcc',
	
	BONDBALL_STROKESTYLE: 'black',
	BONDBALL_STROKEWIDTH: 2,
	EYEBALL_STROKESTYLE: 'black',
	EYEBALL_STROKEWIDTH: 3,
	EYEBALL_WIDTH: 0.6,
	EYEBALL_HEIGHT: 0.5,
	EYEBALL_OFFSET_X: 1.2,
	EYEBALL_OFFSET_Y: 1.2,
	EYEBALL_MOVEMENT_OFFSET_X: 0.4,
	EYEBALL_MOVEMENT_OFFSET_Y: 0.8,
	PUPIL_RADIUS: 0.25,
	PUPIL_MOVEMENT_INTENSITY_X: 0.5,
	PUPIL_MOVEMENT_INTENSITY_Y: 0.4,
	
	MOUTH_OFFSET_X: 0,
	MOUTH_OFFSET_Y: -2,
	MOUTH_HEIGHT: 1,
	MOUTH_WIDTH: 1,
	
	AUTODROPPER_AUTOLAUNCH_INTERVAL: 300,
	
	RANDOM_INIT_CHARAVATARS: 20,
	
	
	EXTRA_BALL_GENERATION_CHANCE: 0,
	EXTRA_BALL_SCALE: 0.75,
	EXTRA_BALL_ROPE_LENGTH: 50,
	EXTRA_BALL_ROPE_STIFFNESS: 0.1,
	EXTRA_BALL_MIN_SIZE: 8,
	
	IS_DEBUG_MODE_ENABLED: false,
	
	MUSIC_BPM: 120,
	MUSIC_SONG_LENGTH_IN_SECONDS: 180,
	
};


let gameSettings = {
	displayCharNames: true,
}

const colorTable = generateColorLookupTable(); // function declared in helpful_function.js

const rainbowGemSpritesheet = new Image();
rainbowGemSpritesheet.src = '../rainbowgemspritesheet.png';

const rainbowGemSprites = [
	{ x: 0, y: 0, width: 128, height: 128 }, // heart
	{ x: 128, y: 0, width: 128, height: 128 }, // double rainbow
	{ x: 256, y: 0, width: 128, height: 128 }, // kiki
	{ x: 384, y: 0, width: 128, height: 128 }, // square
	
	{ x: 0, y: 128, width: 128, height: 128 }, // circle
	{ x: 128, y: 128, width: 128, height: 128 }, // engagement diamond
	{ x: 256, y: 128, width: 128, height: 128 }, // hexmond
	{ x: 256, y: 128, width: 128, height: 128 }, // octomond
];

const blockBreakSpritesheet = new Image();
blockBreakSpritesheet.src = '../blockbreakspritesheet.png';

const blockBreakSprites = [
	{ x: 0, y: 0, width: 64, height: 64 }, // break texture 1 stage 1
	{ x: 64, y: 0, width: 64, height: 64 }, // break texture 1 stage 2
	{ x: 128, y: 0, width: 64, height: 64 }, // break texture 1 stage 3
	{ x: 196, y: 0, width: 64, height: 64 }, // break texture 1 stage 4
	
	{ x: 0, y: 64, width: 64, height: 64 }, // break texture 2 stage 1
	{ x: 64, y: 64, width: 64, height: 64 }, // break texture 2 stage 2
	{ x: 128, y: 64, width: 64, height: 64 }, // break texture 2 stage 3
	{ x: 196, y: 64, width: 64, height: 64 }, // break texture 2 stage 4
	
	{ x: 0, y: 128, width: 64, height: 64 }, // break texture 3 stage 1
	{ x: 64, y: 128, width: 64, height: 64 }, // break texture 3 stage 2
	{ x: 128, y: 128, width: 64, height: 64 }, // break texture 3 stage 3
	{ x: 196, y: 128, width: 64, height: 64 }, // break texture 3 stage 4
	
	{ x: 0, y: 196, width: 64, height: 64 }, // break texture 4 stage 1
	{ x: 64, y: 196, width: 64, height: 64 }, // break texture 4 stage 2
	{ x: 128, y: 196, width: 64, height: 64 }, // break texture 4 stage 3
	{ x: 196, y: 196, width: 64, height: 64 }, // break texture 4 stage 4
];
const rotatedSpritesCache = {}; // Cache for storing rotated sprites

const mouthSpritesheet = new Image();
mouthSpritesheet.src = '../mouth_spritesheet.png'; // https://au.pinterest.com/pin/665829126129466197/

const mouthSprites = [
    { x: 0, y: 0, width: 256, height: 256 },   // Smile, mouth open (huge, no dimples)
    { x: 256, y: 0, width: 256, height: 256 },   // Smile, mouth open (huge)
    { x: 512, y: 0, width: 256, height: 256 },   // Smile, mouth open (huge, black bg)
    { x: 768, y: 0, width: 256, height: 256 },   // Frown, mouth open (huge)

    { x: 0, y: 256, width: 256, height: 256 },   // Smile (big, reverse dimples)
    { x: 256, y: 256, width: 256, height: 256 },   // Smile 
    { x: 512, y: 256, width: 256, height: 256 },   // Smile (big, tongue out, reverse dimples)
    { x: 768, y: 256, width: 256, height: 256 },   // Smile, mouth open (huge, red bg)

    { x: 0, y: 512, width: 256, height: 256 },   // Smile, toothy
    { x: 256, y: 512, width: 256, height: 256 },   // Smile slightly open, toothy
    { x: 512, y: 512, width: 256, height: 256 },   // Smile (tongue out)
    { x: 768, y: 512, width: 256, height: 256 },   // Smile (tongue out, reverse dimples)

    { x: 0, y: 768, width: 256, height: 256 },   // Smile slightly open, toothy (tongue out) 
    { x: 256, y: 768, width: 256, height: 256 },   // Gasping rectangular
    { x: 512, y: 768, width: 256, height: 256 },   // Frown
    { x: 768, y: 768, width: 256, height: 256 },   // Frown with chin crease

    { x: 0, y: 1024, width: 256, height: 256 },   // Twist
    { x: 256, y: 1024, width: 256, height: 256 },   // Twist, toothy
    { x: 512, y: 1024, width: 256, height: 256 },   // Twist, tongue out
    { x: 768, y: 1024, width: 256, height: 256 },   // Twist, huge tongue out

    { x: 0, y: 1280, width: 256, height: 256 },   // Butternut pumpkin shape
    { x: 256, y: 1280, width: 256, height: 256 },   // Yell/gasp
    { x: 512, y: 1280, width: 256, height: 256 },   // Scream/roar
    { x: 768, y: 1280, width: 256, height: 256 },   // Akward kidney shape
];


/*


const armSegmentWidth = CONFIG.BONDBALL_RADIUS * 0.08;
const armSegmentHeight = CONFIG.BONDBALL_RADIUS * 0.6; // Increased length
const armSegmentCount = 2;
function createArm(bondball, xoffset, y = 0, angle) {
  const arm = [];
  const prevBody = bondball;

  for (let i = 0; i < armSegmentCount; i++) {
    const segmentX = xoffset + Math.cos(angle) * (i + 1) * armSegmentHeight * 0.5;
    const segmentY = y + Math.sin(angle) * (i + 1) * armSegmentHeight * 0.5;
    const segment = Matter.Bodies.rectangle(segmentX, segmentY, armSegmentWidth, armSegmentHeight, {
      collisionFilter: { category: 0x0000, mask: 0x0000 },
      render: { fillStyle: '#00ffcc' },
      // Add some "wobbliness" with reduced stiffness and increased damping
      mass: 0.1,
      stiffness: 0.05,
      damping: 0.2,
    });
    arm.push(segment);

    if (i > 0) {
      const constraint = Matter.Constraint.create({
        bodyA: prevBody,
        pointA: { x: 0, y: 0 },
        bodyB: segment,
        pointB: { x: 0, y: -armSegmentHeight * 0.5 },
        stiffness: 0.1,
        length: armSegmentHeight,
      });
      Matter.World.add(this.world, constraint);
    }
    prevBody = segment;
  }

  return arm;
} */