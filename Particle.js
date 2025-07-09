class BaseParticle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.alpha = 1;
        this.sprite = new PIXI.Sprite();
        this.sprite.tint = color;
        this.sprite.alpha = this.alpha;
        this.sprite.x = this.x;
        this.sprite.y = this.y;
    }

    reset(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.alpha = 1;
        this.sprite.tint = color;
        this.sprite.alpha = this.alpha;
        this.sprite.x = this.x;
        this.sprite.y = this.y;
    }

    update() {
        // Common update logic, if any
    }

    addToStage(stage) {
        stage.addChild(this.sprite);
    }

    removeFromStage(stage) {
        stage.removeChild(this.sprite);
    }
}


class Particle extends BaseParticle {
    constructor(x, y, color, ttype = 0) {
        super(x, y, color);
        this.size = Math.random() * 5 + 2;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
        this.type = ttype;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.01;
        if (this.alpha < 0) this.alpha = 0;
    }
	updateMagnetic(targetX, targetY, attractionStrength = 0.05) {
        this.x += (targetX - this.x) * attractionStrength;
        this.y += (targetY - this.y) * attractionStrength;
        this.alpha -= 0.01;
    }
    draw(ctx) {
        // ctx.save();
        // ctx.globalAlpha = this.alpha;
        // ctx.beginPath();
        // ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // ctx.fillStyle = this.color;
        // ctx.fill();
        // ctx.restore();
    }
	reset(x, y, color, text) {
		super.reset(x, y, color);
		this.text = text || ''; // Reset the text or set to default
		this.size = 20;
		this.speedY = -1.5;
		this.alpha = 1; // Reset fading
	}

}
class DamageTextParticle extends BaseParticle {
    constructor(x, y, color, text) {
        super(x, y, color);
        this.text = text;
        this.size = 20;
        this.speedY = -1.5;
        this.alpha = 1;

        this.textSprite = new PIXI.Text(text, { font: '20px Arial', fill: color, align: 'center' });
        this.textSprite.x = this.x;
        this.textSprite.y = this.y;
        this.textSprite.alpha = this.alpha;
    }

    update() {
        this.y += this.speedY;
        this.alpha -= 0.02;
        if (this.alpha < 0) this.alpha = 0;

        this.sprite.y = this.y;
        this.textSprite.y = this.y;
        this.sprite.alpha = this.alpha;
        this.textSprite.alpha = this.alpha;
    }

    reset(x, y, color, text) {
        super.reset(x, y, color);
        this.text = text || '';
        this.textSprite.text = this.text;
        this.textSprite.x = this.x;
        this.textSprite.y = this.y;
        this.textSprite.alpha = this.alpha;
        this.size = 20;
        this.speedY = -1.5;
        this.alpha = 1;
    }

    addToStage(stage) {
        super.addToStage(stage);
        stage.addChild(this.textSprite);
    }

    removeFromStage(stage) {
        super.removeFromStage(stage);
        stage.removeChild(this.textSprite);
    }
}

class BlockBreakParticle extends BaseParticle {
    constructor(x, y, color) {
        super(x, y, color);
        this.size = Math.random() * 6 + 8;
        this.speedX = Math.random() * 6 - 3;  // Initial horizontal speed
        this.speedY = Math.random() * 2 - 2;  // Initial vertical speed
        this.gravity = 0.1;  // Gravity force applied to speedY
        this.inertiaThreshold = 0.75;  // Speed below which inertia is considered "gone"
    }
    update() {
        // Apply gravity once the particle's inertia (initial speed) is below the threshold
        if (Math.abs(this.speedX) < this.inertiaThreshold && Math.abs(this.speedY) < this.inertiaThreshold) {
            this.speedY += this.gravity;  // Start accelerating downward
        }
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedX *= 0.98;
        this.speedY *= 0.98;
        this.size -= 0.05;
        if (this.size < 0) this.size = 0;
        this.alpha -= 0.01;
        if (this.alpha < 0) this.alpha = 0;
    }
    draw(ctx) {
        // ctx.save();
        // ctx.globalAlpha = this.alpha;
        // ctx.beginPath();
        // ctx.rect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        // ctx.fillStyle = this.color;
        // ctx.fill();
        // ctx.restore();
    }
	reset(x, y, color, text) {
		super.reset(x, y, color);
		this.text = text || '';
		this.size = 20;
		this.speedY = -1.5;
		this.alpha = 1;
	}
}
class PuffParticle extends BaseParticle {
    constructor(x, y, color) {
        super(x, y, color);
        this.size = Math.random() * 3 + 2;
        this.alpha = 0.5;
        this.speedX = Math.random() * 2 - 1;
        this.speedY = Math.random() * 2 - 1;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.02;
        if (this.alpha < 0) this.alpha = 0;
    }
    draw(ctx) {
        // ctx.save();
        // ctx.globalAlpha = this.alpha;
        // if (typeof this.color === 'string') {
            // ctx.fillStyle = this.color;
        // } else {
            // ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`;
        // }
        // ctx.beginPath();
        // ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        // ctx.fill();
        // ctx.restore();
    }
	reset(x, y, color, text) {
		super.reset(x, y, color);
		this.text = text || '';
		this.size = 20;
		this.speedY = -1.5;
		this.alpha = 1;
	}
}
class SparkParticle extends BaseParticle {
    constructor(x, y, color) {
        super(x, y, color);
        this.size = Math.random() * 2 + 2;
        this.alpha = 1;
        this.speedX = (Math.random() * 4 - 2);
        this.speedY = -(Math.random() * 4 - 2);
        this.lifespan = Math.random() * 30 + 10;
        this.age = 0;
        this.graphics = new PIXI.Graphics();
        this.draw(); // Initialize the graphics on construction
    }

    draw() {
        this.graphics.clear();
        this.graphics.lineStyle(this.size, this.color, this.alpha);
        this.graphics.moveTo(this.x, this.y);
        this.graphics.lineTo(this.x + this.speedX * 3, this.y + this.speedY * 3);
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.03;
        this.age++;
        if (this.age > this.lifespan || this.alpha < 0) {
            this.alpha = 0;
        }
        this.draw(); // Redraw the graphics on each update
    }

    addToStage(stage) {
        super.addToStage(stage);
        stage.addChild(this.graphics);
    }

    removeFromStage(stage) {
        super.removeFromStage(stage);
        stage.removeChild(this.graphics);
    }

    reset(x, y, color) {
        super.reset(x, y, color);
        this.size = Math.random() * 2 + 2;
        this.speedX = (Math.random() * 4 - 2);
        this.speedY = -(Math.random() * 4 - 2);
        this.lifespan = Math.random() * 30 + 10;
        this.age = 0;
        this.alpha = 1;
        this.draw(); // Reset the graphics
    }
}


class MagneticParticle extends BaseParticle {
    constructor(x, y, color, targetX, targetY) {
        super(x, y, color);
        this.size = Math.random() * 5 + 2;
        this.targetX = targetX;
        this.targetY = targetY;
        this.attractionStrength = Math.random() * 0.1 + 0.01;
        this.graphics = new PIXI.Graphics();
        this.lifespan = Math.random() * 30 + 10;
        this.age = 0;
        this.draw();
    }

    update() {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minSpeed = 5;
        let attractionStrength = this.attractionStrength * 0.3;
        if (distance < minSpeed) {
            attractionStrength = 1;
        }
        const maxSpeed = 40;
        const speed = Math.min(maxSpeed, attractionStrength * distance);
        this.x += dx / distance * speed;
        this.y += dy / distance * speed;
        this.size -= 0.005;
        if (this.size < 0) this.size = 0;
        this.alpha -= 0.005;
        if (this.alpha < 0) this.alpha = 0;
        this.draw();
    }

    draw() {
        this.graphics.clear();
        this.graphics.beginFill(this.color);
        this.graphics.drawCircle(this.x, this.y, this.size / 2);
        this.graphics.endFill();
    }

    reset(x, y, color, targetX, targetY) {
        super.reset(x, y, color);
        this.size = Math.random() * 5 + 2;
        this.targetX = targetX;
        this.targetY = targetY;
        this.alpha = 1;
        this.age = 0;
        this.draw();
    }

    addToStage(stage) {
        super.addToStage(stage);
        stage.addChild(this.graphics);
    }

    removeFromStage(stage) {
        super.removeFromStage(stage);
        stage.removeChild(this.graphics);
    }
}

class PrismaticSplinterParticle extends BaseParticle {
    constructor(x, y, color, text) {
        super(x, y, color);
        this.size = Math.random() * 4 + 3;  // Larger initial size for a more dramatic effect
        this.alpha = 1;  // Full opacity initially
        this.speedX = Math.random() * 14 - 7;  // Random horizontal speed
        this.speedY = Math.random() * 14 - 7;  // Random vertical speed
        this.gravity = 0.05;  // Gravity to slowly pull the particle down
        this.color = this.getRandomColor();  // Set a random color from the color table
		this.text = '';
		this.graphics = new PIXI.Graphics();
        this.draw(); // Initialize the graphics on construction
    }

    // Function to pick a random color from the global colorTable
    getRandomColor() {
        return colorTable[Math.floor(Math.random() * colorTable.length)];
    }

    update() {
        // Update position
        this.x += this.speedX;
        this.y += this.speedY;

        // Apply gravity
        this.speedY += this.gravity;

        // Gradually slow the particle down
        this.speedX *= 0.99;
        this.speedY *= 0.99;

        // Shrink the size and fade out the particle
        this.size -= 0.11;
        if (this.size < 0) this.size = 0;

        this.alpha -= 0.02;
        if (this.alpha < 0) this.alpha = 0;
		
		this.draw();
    }

draw(app) {
        this.graphics.clear();
        this.graphics.lineStyle(this.size, this.color, this.alpha);
        this.graphics.moveTo(this.x, this.y);
        this.graphics.lineTo(this.x + this.speedX * 3, this.y + this.speedY * 3);
}


    reset(x, y) {
        super.reset(x, y);
        this.size = Math.random() * 8 + 12;
        this.speedX = Math.random() * 8 - 4;
        this.speedY = Math.random() * 8 - 4;
        this.alpha = 1;
        this.color = this.getRandomColor();  // Reset color to another random one
		this.text = '';
		this.age = 0;
		this.draw();
    }
	addToStage(stage) {
        super.addToStage(stage);
        stage.addChild(this.graphics);
    }

    removeFromStage(stage) {
        super.removeFromStage(stage);
        stage.removeChild(this.graphics);
    }
}






class ScoreGainParticle extends BaseParticle {
  constructor(x, y, scoreGained, options = {}) {
    super(x, y, 'white');
    this.scoreGained = scoreGained;
    this.options = {
      size: options.size || 40,
      speedY: options.speedY || -2,
      alpha: options.alpha || 1,
      scaleSpeed: options.scaleSpeed || 1.1,
      rotation: options.rotation || 0,
      rotationSpeed: options.rotationSpeed || 0,
      color: options.color || 'gold',
      textColor: options.textColor || 'white',
      font: options.font || '700 40px Arial',
      shadowColor: options.shadowColor || 'rgba(0, 0, 0, 0.5)',
      shadowBlur: options.shadowBlur || 10,
      strokeColor: options.strokeColor || 'black', // Default stroke color
    };
    this.size = this.options.size;
    this.speedY = this.options.speedY;
    this.alpha = this.options.alpha;
    this.scale = 1;
    this.rotation = this.options.rotation;
    this.rotationSpeed = this.options.rotationSpeed;
  }

  update() {
    this.y += this.speedY;
    this.alpha -= 0.02;
    this.scale *= this.options.scaleSpeed;
    this.rotation += this.rotationSpeed;

    if (this.alpha < 0) this.alpha = 0;
  }

  draw(ctx) {
	  /*
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);

    ctx.font = this.options.font;
    let textWidth = ctx.measureText(this.scoreGained.toLocaleString()).width;

    // Adjust translation based on scale to move left as it grows
    let scaleFactor = this.scale;
    ctx.translate(-textWidth / 2 * scaleFactor, 0);

    ctx.rotate(this.rotation);
    ctx.scale(scaleFactor, scaleFactor);

    ctx.shadowColor = this.options.shadowColor;
    ctx.shadowBlur = this.options.shadowBlur;
    ctx.fillStyle = this.options.color;
    ctx.fillText(this.scoreGained.toLocaleString(), 0, 0);

    // Stroke the text with the specified strokeColor
    ctx.strokeStyle = this.options.strokeColor;
	ctx.lineWidth = 0.5;
    ctx.strokeText(this.scoreGained.toLocaleString(), 0, 0);

    ctx.restore();
	*/
  }

  reset(x, y, scoreGained, options = {}) {
    super.reset(x, y, 'white');
    this.scoreGained = scoreGained;
    this.options = {
      ...this.options,
      ...options,
    };
    this.size = this.options.size;
    this.speedY = this.options.speedY;
    this.alpha = this.options.alpha;
    this.scale = 1;
    this.rotation = this.options.rotation;
    this.rotationSpeed = this.options.rotationSpeed;
  }
}


// it's actually not epic at all :(
class EpicScoreParticle extends BaseParticle {
    constructor(x, y, color, text, score) {
        super(x, y, color);
        this.text = text;
        this.score = score;
        this.baseSize = 20; // Base size for smaller gains
        this.size = this.calculateSize();
        this.speedY = -2; // Default upward movement
        this.alpha = 1;
        this.maxAlpha = 1;
        this.bounce = 0.3;
        this.particles = []; // For additional visual effects
        this.createParticles();
        this.scaleFactor = 1 + Math.log10(score + 1) * 0.1; // Scaling factor for large scores
        this.rotation = 0; // Optional rotation for dramatic effect
    }

    // Adjust size based on the score
    calculateSize() {
        return this.baseSize + Math.min(50, Math.log10(this.score + 1) * 10);
    }

    // Generate extra sparkle particles for large scores
    createParticles() {
        const particleCount = Math.min(10, Math.log10(this.score + 1) * 5);
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: this.x,
                y: this.y,
                angle: Math.random() * 2 * Math.PI,
                speed: Math.random() * 2 + 1,
                size: Math.random() * 3 + 1,
                lifetime: Math.random() * 30 + 30,
                alpha: 1
            });
        }
    }

    // Update the particle movement and fade out effect
    update() {
        // Text movement
        this.y += this.speedY * this.scaleFactor;
        this.alpha -= 0.02 * this.scaleFactor;
        if (this.alpha < 0) this.alpha = 0;

        // Bounce effect for large gains
        if (this.bounce > 0) {
            this.size += this.bounce;
            this.bounce -= 0.05;
        }

        // Update sparkle particles
        this.particles.forEach(p => {
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            p.alpha -= 0.02;
            p.lifetime--;
        });
        this.particles = this.particles.filter(p => p.lifetime > 0 && p.alpha > 0);
    }

    // Draw the score text and particles
    draw(ctx) {
        ctx.save();

        // Apply transparency and size scaling
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = "center";

        // Draw score text with optional rotation for large gains
        if (this.score > 29) {
            this.rotation += 0.02;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.fillText(this.text, 0, 0);
            ctx.rotate(-this.rotation);
            ctx.translate(-this.x, -this.y);
        } else {
            ctx.fillText(this.text, this.x, this.y);
        }

        // Draw shadow or glow effect for large scores
        if (this.score > 8) {
            ctx.strokeStyle = "rgba(255,255,255,0.7)";
            ctx.lineWidth = 2;
            ctx.strokeText(this.text, this.x, this.y);
        }

        // Draw additional sparkle particles
        this.particles.forEach(p => {
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    // Reset the particle, allowing reuse for efficiency
    reset(x, y, color, text, score) {
        super.reset(x, y, color);
        this.text = text || '';
        this.score = score || 0;
        this.size = this.calculateSize();
        this.alpha = 1;
        this.bounce = 0.3;
        this.particles = [];
        this.createParticles();
    }
}