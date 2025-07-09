function findClosestTarget(position, targets) {
    let closest = null;
    let minDistanceSquared = Infinity;

    for (const target of targets) {
        const dx = target.position.x - position.x;
        const dy = target.position.y - position.y;
        const distanceSquared = dx * dx + dy * dy;

        if (distanceSquared < minDistanceSquared) {
            minDistanceSquared = distanceSquared;
            closest = target;
        }
    }

    return closest;
}
function nudgeBondballTowardsTarget(bondball, target, timeToEvent) {

    // Calculate vector from bondball to target
    const dx = target.position.x - bondball.position.x;
    const dy = target.position.y - bondball.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
	
    // Calculate required velocity to reach target in timeToEvent
    const requiredVelocityX = dx / timeToEvent;
    const requiredVelocityY = dy / timeToEvent;

    // Current velocity
    const currentVelocityX = bondball.velocity.x;
    const currentVelocityY = bondball.velocity.y;

    // Calculate the adjustment needed
    let adjustmentX = requiredVelocityX - currentVelocityX;
    let adjustmentY = requiredVelocityY - currentVelocityY;

    // Limit the adjustment to avoid sudden changes
    const maxAdjustment = 0.05; // Adjust this value as needed
    const adjustmentMagnitude = Math.sqrt(adjustmentX * adjustmentX + adjustmentY * adjustmentY);

    if (adjustmentMagnitude > maxAdjustment) {
        const scalingFactor = maxAdjustment / adjustmentMagnitude;
        adjustmentX *= scalingFactor;
        adjustmentY *= scalingFactor;
    }

    // Apply the adjustment as a force
    const mass = bondball.mass;
    const forceX = adjustmentX * mass;
    const forceY = adjustmentY * mass;

    // Calculate the per-frame force
    const framesUntilEvent = Math.ceil(timeToEvent / game.physics.engine.timing.lastDelta);
    const perFrameForceX = forceX / framesUntilEvent;
    const perFrameForceY = forceY / framesUntilEvent;

    // Apply the per-frame force
    Matter.Body.applyForce(bondball, bondball.position, { x: perFrameForceX, y: perFrameForceY });
}


function getRandomName() {
    const syllables = [
        "ka", "lo", "di", "sa", "mi", "ra", "te", "no", "vi", "zo", "fa", "ku", "zi", "po", "li", "fu", "do", "ma", "de", "re", "di", "ke", "se", "so", "su",
        "la", "li", "lu", "le", "lo", "ly", "ra", "ri", "ru", "re", "ro", "ry",
        "ai", "ei", "oi", "au", "ou",
        "ing", "er", "or", "ir", "ur", "ar",
        "a", "e", "i", "o", "u",
        "ay", "ey", "oy", "au", "ow",
        "ee", "oo",
        "ble", "bue", "bri", "bra", "bru", 
        "clo", "cle", "cli", "cra", "cre",
        "fle", "flo", "fli", "fro", "flue",
        "gle", "glo", "gli", "gra", "gre",
        "ple", "plo", "pli", "pra", "pre",
        "swa", "swo", "sly", "sli", "sloe",
        "ion", "ing", "est", "ant", "ent", "ism", "ous", "ity", 
        "pre", "sub", "ex", "re", "in", "un", "de", "com"
    ];

    const symbols = ['¿','©','®','§','±','¼','½','¾','¤','œ','Ƨ','Ʃ','ǂ','Ə','Ɣ'];
    
    const nameLength = Math.floor(Math.random() * 3) + 2;
    let returnName = "";
    for (let i = 0; i < nameLength; i++) {
        const randomSyllable = syllables[Math.floor(Math.random() * syllables.length)];
        returnName += randomSyllable;
        // add a symbol after each syllable except the last one
        if (i < nameLength - 1) {
            returnName += symbols[Math.floor(Math.random() * symbols.length)];
        }
    }
    // Capitalize the first letter
    returnName = returnName.charAt(0).toUpperCase() + returnName.slice(1);
    
    // chance to add a symbol at the end
    if (Math.random() < 0.7) {
        returnName += symbols[Math.floor(Math.random() * symbols.length)];
    }
    return returnName;
}
function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}
function getShuffledArray(originalArray) {
  const arrayCopy = [...originalArray];
  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[j]] = [arrayCopy[j], arrayCopy[i]];
  }
  return arrayCopy;
}
function getRandomColor() {
	const r = Math.floor(Math.random() * 256);
	const g = Math.floor(Math.random() * 256);
	const b = Math.floor(Math.random() * 256);
	return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
// Slightly darken using HSL
function getSlightlyDarkerColor(hexColor) {
  const [ r, g, b ] = hexToRgb(hexColor);
  const [h, s, l] = rgbToHsl(r, g, b);
  const newL = Math.max(0, l * 0.7);  // Decrease lightness by 10%
  const { r: newR, g: newG, b: newB } = hslToRgb(h, s, newL);
  return rgbToHex(newR, newG, newB);
}
function getRandomLuminantColor(minLuminance) {
    let r, g, b, lum;
    do {
        r = Math.floor(Math.random() * 256);
        g = Math.floor(Math.random() * 256);
        b = Math.floor(Math.random() * 256);
        lum = luminance(r, g, b);
    } while (lum < minLuminance);

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
function hexToRgb(hex) {
    hex = hex.replace(/^#/, '');
    let bigint = parseInt(hex, 16);
    let r = (bigint >> 16) & 255;
    let g = (bigint >> 8) & 255;
    let b = bigint & 255;
    return [r, g, b];
}
function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;

    let h, s;
    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h * 360, s * 100, l * 100];
}
function hslToRgb(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}
function luminance(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    r = r <= 0.03928 ? r / 12.92 : Math.pow(((r + 0.055) / 1.055), 2.4);
    g = g <= 0.03928 ? g / 12.92 : Math.pow(((g + 0.055) / 1.055), 2.4);
    b = b <= 0.03928 ? b / 12.92 : Math.pow(((b + 0.055) / 1.055), 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function getRandomHueHex() {
    let hue = Math.floor(Math.random() * 360);
    let rgb = hsvToRgb(hue, 100, 100);
    return rgbToHex(rgb[0], rgb[1], rgb[2]);
}
function getRandomLuminantHueHex(minLuminance = 0.2) {
    let hue, rgb, lum;
    do {
        hue = Math.floor(Math.random() * 360);
        rgb = hsvToRgb(hue, 100, 100); // 100% saturation and value
        lum = luminance(rgb[0], rgb[1], rgb[2]);
    } while (lum < minLuminance);

    return rgbToHex(rgb[0], rgb[1], rgb[2]);
}

function getRandomNonLuminantHueHex(maxLuminance = 0.6) {
    let hue, rgb, lum;
    do {
        hue = Math.floor(Math.random() * 360);
        rgb = hsvToRgb(hue, 100, 100); // 100% saturation and value
        lum = luminance(rgb[0], rgb[1], rgb[2]);
    } while (lum > maxLuminance);

    return rgbToHex(rgb[0], rgb[1], rgb[2]);
}

function generateUniqueColors(numberOfColors, minLuminance = 0.2) {
  const colors = [];
  const hueStep = 360 / numberOfColors;

  for (let i = 0; i < numberOfColors; i++) {
    // Calculate the starting hue for this color
    let hue = i * hueStep;

    // Generate a color with 100% saturation and value
    let rgb = hsvToRgb(hue, 100, 100);

    // Calculate the luminance
    let lum = luminance(rgb[0], rgb[1], rgb[2]);

    // If luminance is below the threshold, adjust the hue to find a valid color
    while (lum < minLuminance) {
      hue += 1; // Increment the hue
      rgb = hsvToRgb(hue % 360, 100, 100); // Wrap around the hue
      lum = luminance(rgb[0], rgb[1], rgb[2]);
    }

    // Add the valid color to the array
    colors.push(rgbToHex(rgb[0], rgb[1], rgb[2]));
  }

  return colors;
}


function hsvToRgb(h, s, v) {
    s /= 100;
    v /= 100;

    let c = v * s;
    let x = c * (1 - Math.abs((h / 60) % 2 - 1));
    let m = v - c;
    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) {
        r = c;
        g = x;
        b = 0;
    } else if (h >= 60 && h < 120) {
        r = x;
        g = c;
        b = 0;
    } else if (h >= 120 && h < 180) {
        r = 0;
        g = c;
        b = x;
    } else if (h >= 180 && h < 240) {
        r = 0;
        g = x;
        b = c;
    } else if (h >= 240 && h < 300) {
        r = x;
        g = 0;
        b = c;
    } else if (h >= 300 && h < 360) {
        r = c;
        g = 0;
        b = x;
    }
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);
    return [r, g, b];
}
function rgbToHex(r, g, b) {
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
}

function shouldThisTextHaveADarkBackground(textColor) {
    const [r, g, b] = hexToRgb(textColor);
    const lum = luminance(r, g, b);
    // threshold for luminance to decide if the background should be dark
    return lum > 0.2;
}



class SimplexNoise {
    constructor() {
        this.grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
                      [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
                      [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
        this.p = [];
        for (let i = 0; i < 256; i++) this.p[i] = Math.floor(Math.random() * 256);
        this.perm = [];
        for (let i = 0; i < 512; i++) this.perm[i] = this.p[i & 255];
    }

    dot(g, x, y) {
        return g[0] * x + g[1] * y;
    }

    noise2D(xin, yin) {
        let n0, n1, n2;
        const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
        const s = (xin + yin) * F2;
        const i = Math.floor(xin + s);
        const j = Math.floor(yin + s);
        const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
        const t = (i + j) * G2;
        const X0 = i - t;
        const Y0 = j - t;
        const x0 = xin - X0;
        const y0 = yin - Y0;

        let i1, j1;
        if (x0 > y0) { i1 = 1; j1 = 0; } else { i1 = 0; j1 = 1; }

        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2;
        const y2 = y0 - 1.0 + 2.0 * G2;

        const ii = i & 255;
        const jj = j & 255;
        const gi0 = this.perm[ii + this.perm[jj]] % 12;
        const gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12;
        const gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12;

        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 < 0) n0 = 0.0;
        else {
            t0 *= t0;
            n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
        }

        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 < 0) n1 = 0.0;
        else {
            t1 *= t1;
            n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
        }

        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 < 0) n2 = 0.0;
        else {
            t2 *= t2;
            n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
        }

        return 70.0 * (n0 + n1 + n2);
    }
}
class PerlinNoise {
    constructor() {
        this.grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
                      [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
                      [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];

        this.p = [];
        for (let i = 0; i < 256; i++) {
            this.p[i] = Math.floor(Math.random() * 256);
        }

        this.perm = [];
        for (let i = 0; i < 512; i++) {
            this.perm[i] = this.p[i & 255];
        }
    }

    dot(g, x, y) {
        return g[0] * x + g[1] * y;
    }

    noise2D(x, y) {
        // Noise generation logic based on gradients and permutations
        const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
        const s = (x + y) * F2;
        const i = Math.floor(x + s);
        const j = Math.floor(y + s);
        const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
        const t = (i + j) * G2;
        const X0 = i - t;
        const Y0 = j - t;
        const x0 = x - X0;
        const y0 = y - Y0;

        let i1, j1;
        if (x0 > y0) {
            i1 = 1; j1 = 0;
        } else {
            i1 = 0; j1 = 1;
        }

        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1.0 + 2.0 * G2;
        const y2 = y0 - 1.0 + 2.0 * G2;

        const ii = i & 255;
        const jj = j & 255;
        const gi0 = this.perm[ii + this.perm[jj]] % 12;
        const gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12;
        const gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12;

        let t0 = 0.5 - x0 * x0 - y0 * y0;
        let n0 = 0;
        if (t0 >= 0) {
            t0 *= t0;
            n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
        }

        let t1 = 0.5 - x1 * x1 - y1 * y1;
        let n1 = 0;
        if (t1 >= 0) {
            t1 *= t1;
            n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
        }

        let t2 = 0.5 - x2 * x2 - y2 * y2;
        let n2 = 0;
        if (t2 >= 0) {
            t2 *= t2;
            n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
        }

        // Return the noise value
        return 70.0 * (n0 + n1 + n2);
    }
}
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
} 

// This function rotates the spritesheet to provide off-canvas images so that it doesn't have to be rotated every frame
function setupRotatedImages(spriteSheet) {
    const rotatedImages = {};
    const numRotations = 12; // 360 degrees / 30 degrees
    for (let damageLevel = 1; damageLevel <= 4; damageLevel++) {
        for (let textureRow = 0; textureRow < 4; textureRow++) {
            rotatedImages[textureRow] = rotatedImages[textureRow] || {};
            for (let i = 0; i < numRotations; i++) {
                const angle = (i * 30) * Math.PI / 180;
                const offCanvas = document.createElement('canvas');
                offCanvas.width = 64;
                offCanvas.height = 64;
                const offCtx = offCanvas.getContext('2d');
                const spriteX = (damageLevel - 1) * 64;
                const spriteY = textureRow * 64;
                offCtx.translate(32, 32); // Center of the canvas
                offCtx.rotate(angle);
                offCtx.translate(-32, -32); // Reset translation back to top-left
                offCtx.drawImage(spriteSheet, spriteX, spriteY, 64, 64, 0, 0, 64, 64);
                rotatedImages[textureRow][damageLevel] = rotatedImages[textureRow][damageLevel] || [];
                rotatedImages[textureRow][damageLevel].push(offCanvas);
            }
        }
    }
    return rotatedImages;
}

function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}
function snapTo30Degrees(angleInRadians) {
    let angleInDegrees = angleInRadians * (180 / Math.PI);
    let snappedAngle = Math.round(angleInDegrees / 30) * 30;
    return degreesToRadians(snappedAngle);
}

function getRotatedSprite(sprite, angleInRadians, spriteX, spriteY) {
    const snappedAngle = snapTo30Degrees(angleInRadians);
    const key = `${sprite.id}_${spriteX}_${spriteY}_${snappedAngle}`;
    if (!rotatedSpritesCache[key]) {
        const offscreenCanvas = document.createElement('canvas');
        offscreenCanvas.width = 64;
        offscreenCanvas.height = 64;
        const offscreenCtx = offscreenCanvas.getContext('2d');
        offscreenCtx.save();
        offscreenCtx.translate(32, 32);
        offscreenCtx.rotate(snappedAngle);
        offscreenCtx.drawImage(sprite, spriteX, spriteY, 64, 64, -32, -32, 64, 64);
        offscreenCtx.restore();
        rotatedSpritesCache[key] = offscreenCanvas;
    }
    return rotatedSpritesCache[key];
}

function getRandomRotationIn30Degrees() {
    const randomIncrement = Math.floor(Math.random() * 12); // Random integer from 0 to 11
    const angleInDegrees = randomIncrement * 30; // 0°, 30°, 60°, ..., 330°
    return degreesToRadians(angleInDegrees); // Convert to radians
}


function generateColorLookupTable(totalSteps = 360) {
    const colorLookupTable = [];
    
    for (let i = 0; i < totalSteps; i++) {
        colorLookupTable.push(getColorFromCounter(i, totalSteps));
    }

    return colorLookupTable;
}

function getColorFromCounter(counter, totalSteps = 360) {
    // Map the counter to a hue value
    let hue = (counter % totalSteps) / totalSteps * 360; 
    // Return color in HSL format and convert to RGB if needed
    return `hsl(${hue}, 100%, 50%)`;
}

function getRandomCoolDarkColor(darkness) {
    // Ensure darkness is between 0 and 1
    darkness = Math.max(0, Math.min(1, darkness));

    // Cool colors are typically in the blue, green, or purple range
    // We can bias the random color generation towards those hues
    const coolColorRanges = [
        { r: [0, 100], g: [0, 150], b: [150, 255] },  // Blue
        { r: [0, 150], g: [100, 255], b: [100, 255] }, // Greenish-blue
        { r: [100, 200], g: [0, 100], b: [150, 255] }, // Purple
    ];

    // Randomly choose a cool color range (between blue, green, or purple)
    const range = coolColorRanges[Math.floor(Math.random() * coolColorRanges.length)];

    // Calculate the RGB components based on the darkness level
    const r = Math.floor(range.r[0] + (range.r[1] - range.r[0]) * darkness);
    const g = Math.floor(range.g[0] + (range.g[1] - range.g[0]) * darkness);
    const b = Math.floor(range.b[0] + (range.b[1] - range.b[0]) * darkness);

    // Convert to hex
    const toHex = (value) => value.toString(16).padStart(2, '0');

    // Return the hex color
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
function getRandomCoolerDarkerColor(darkness) {
    // Ensure darkness is between 0 and 1
    darkness = Math.max(0, Math.min(1, darkness));

    // Define the cool color range
    const minRed = 0;
    const maxRed = 64; // Darker red component
    const minGreen = 0;
    const maxGreen = 128; // Medium green component
    const minBlue = 128; // Brighter blue component
    const maxBlue = 255;

    // Generate random values for RGB components
    const red = Math.floor(Math.random() * (maxRed - minRed + 1)) + minRed;
    const green = Math.floor(Math.random() * (maxGreen - minGreen + 1)) + minGreen;
    const blue = Math.floor(Math.random() * (maxBlue - minBlue + 1)) + minBlue;

    // Adjust brightness based on darkness level
    const adjustedRed = Math.floor(red * darkness);
    const adjustedGreen = Math.floor(green * darkness);
    const adjustedBlue = Math.floor(blue * darkness);

    // Convert RGB to hexadecimal
    const hexRed = adjustedRed.toString(16).padStart(2, '0');
    const hexGreen = adjustedGreen.toString(16).padStart(2, '0');
    const hexBlue = adjustedBlue.toString(16).padStart(2, '0');

    return `#${hexRed}${hexGreen}${hexBlue}`;
}

function generateRidiculousHeading() {
  const headings = [
    () => {
      const adjectives = ["Jiggly", "Bouncy", "Sparkly", "Rainbow-licious", "Globular", "Sphericalistic"];
      const nouns = ["Mayhem", "Madness", "Chaos", "Shenanigans", "Hullabaloo", "Flibbertigibbet"];
      return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]} Concluded!`;
    },
    () => {
      const actions = ["Rolled", "Bounced", "Tumbled", "Careened", "Zipped", "Zoomed"];
      const destinations = ["Into Oblivion", "Off the Edge", "To Glory(?)", "Into a Rainbow Portal", "Through the Wormhole of Time", "To the Snack Bar"];
      return `The Balls Have ${actions[Math.floor(Math.random() * actions.length)]} ${destinations[Math.floor(Math.random() * destinations.length)]}!`;
    },
    () => {
      const exclamations = ["Oh My Glob!", "Holy Moly!", "Great Balls of Fire!", "Rainbow Rampage Over!", "That Was a Doozy!", "What in the Spherical Heck?!"];
      return exclamations[Math.floor(Math.random() * exclamations.length)];
    },
    () => {
      const winners = ["The Green Glob", "The Speedy Sphero", "The Rainbow Roller", "The Zigzag Zoomster", "The Bouncy Bandit", "Sir Bounce-a-lot"];
      const verbs = ["Conquered", "Triumphed", "Dominated", "Out-Bounced", "Out-Rolled", "Achieved Peak Sphericality"];
      return `${winners[Math.floor(Math.random() * winners.length)]} Has ${verbs[Math.floor(Math.random() * verbs.length)]}!`;
    },
    () => `The Gravity Gods Are Pleased (Probably)`,
    () => `That's All, Folks! (Until the Next Ball Drop)`,
    () => `More Gems Than Sense! (And That's Saying Something)`

  ];

  const randomIndex = Math.floor(Math.random() * headings.length);
  // Some headings are functions to generate more randomness within them
  const heading = typeof headings[randomIndex] === 'function' ? headings[randomIndex]() : headings[randomIndex];

  document.getElementById("victory-screen-title").textContent = heading;
}


function generateRandomHeading() {
  const adjectives = [
    "Totally",
    "Completely",
    "Utterly",
    "Mind-Bogglingly",
    "Spectacularly",
    "Awesomely",
    "Ridiculously",
    "Amazingly",
    "Astoundingly",
  ];

  const outcomes = [
    "Over",
    "Finished",
    "Donezo",
    "Kaput",
    "Finito",
    "The End",
    "The Fat Lady Sang",
    "Curtains Closed",
    "Game Over, Man",
  ];

  const ballPuns = [
    "The Balls Have Dropped",
    "Ball-tastic Voyage Ended",
    "The Ball is in Your Court...No More",
    "Ball-istic Fun Times Over",
    "The Ball Has Bounced Its Last",
  ];

  const rainbowPuns = [
    "The Rainbow Has Faded",
    "Rainbow Connection Terminated",
    "The Pot of Gold Has Been Found",
    "Rainbow Ride Over",
    "Colors of the Rainbow Now Just a Memory",
  ];

  const scorePuns = [
    "The Score Has Been Settled",
    "Points Have Been Tallied",
    "The High Score Has Been Crowned",
    "The Leaderboard Has Been Updated",
    "The Numbers Have Been Crunched",
  ];

  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomOutcome = outcomes[Math.floor(Math.random() * outcomes.length)];

  // Randomly choose a category for the heading
  const categories = ["ballPuns", "rainbowPuns", "scorePuns"];
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];

  let randomHeading;

  // Generate a random heading based on the chosen category
  switch (randomCategory) {
    case "ballPuns":
      randomHeading = ballPuns[Math.floor(Math.random() * ballPuns.length)];
      break;
    case "rainbowPuns":
      randomHeading = rainbowPuns[Math.floor(Math.random() * rainbowPuns.length)];
      break;
    case "scorePuns":
      randomHeading = scorePuns[Math.floor(Math.random() * scorePuns.length)];
      break;
    default:
      randomHeading = `${randomAdjective} ${randomOutcome}`;
  }

  // Add a random adjective to the heading (50% chance)
  if (Math.random() < 0.5) {
    randomHeading = `${randomAdjective} ${randomHeading}`;
  }

  // Add an exclamation mark to the heading (75% chance)
  if (Math.random() < 0.75) {
    randomHeading += "!";
  }

  // Update the heading text
  document.getElementById("victory-screen-title").textContent = randomHeading;
}
