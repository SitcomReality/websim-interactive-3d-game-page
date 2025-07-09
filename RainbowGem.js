class RainbowGem {
    constructor(x, y, spritesheet) {
        this.size = CONFIG.TRUSTBLOCK_WIDTH / 2; // Reduce the size by half
        this.spritesheet = spritesheet;
        this.frame = 2;
        this.alpha = 1;
        this.collided = false;
                this.spriteSize = 128; // Original size of the sprite
                this.spriteSheetX = 0;
                this.spriteSheetY = 128;
        this.position = { x: x - (this.size / 2), y: y - (this.size / 2) };
        this.velocity = { x: 0, y: 0 };
                this.label = "rainbow-gem";
                this.invincibilityFrames = 25;
                this.colorOffset = Math.floor(Math.random() * 359) + 1;
				this.lifetime = 500;
    }
	
    createRainbowGem(x, y) {
                const rainbowgem = Matter.Bodies.rectangle(x - (this.size / 2), y - (this.size / 2), this.size, this.size, {
					label: 'rainbow-gem',
					spritesheet: rainbowGemSpritesheet,
					invincibilityFrames: this.invincibilityFrames,
					frame: this.frame,
					spriteSize: this.spriteSize,
					spriteSheetX: this.spriteSheetX,
					spriteSheetY: this.spriteSheetY,
					colorOffset: Math.floor(Math.random() * 359) + 1,
					collisionFilter: {
						category: 0x0000,
						mask: 0x0002
					},
                });
                rainbowgem.size = this.size;
                rainbowgem.floatAmplitude = 3;
                rainbowgem.floatSpeed = 0.02;
                rainbowgem.floatOffset = 1;
                rainbowgem.horizontalSpeed = 1;
				rainbowgem.lifetime = this.lifetime;
                game.physics.bodies.push(rainbowgem);
        }
				

	updateGem(gem) {
	  for (const gem of game.physics.bodies) {
		if (gem.label === 'rainbow-gem') {
			let invincibilityDrift = 0;
			let invincibilityOffset = 1;
		  if (gem.invincibilityFrames > 0) {
			gem.invincibilityFrames--;
			invincibilityDrift = gem.invincibilityFrames / 10;
			//invincibilityOffset = Math.floor(invincibilityDrift * gem.colorOffset);
			if (gem.invincibilityFrames < 10) {
				//invincibilityDrift = 0.0001;
			}
		  }
		  this.applyMagneticPull(gem);
		  const floatSpeed = 0.005; // How quickly the float offset changes
		  let floatAmplitude = 0.5;
		  if (gem.colorOffset > 180) {
			floatAmplitude = -0.5; // How much the gem moves vertically
		  }
		  //gem.floatOffset = gem.floatOffset || 0;
		  gem.floatOffset = invincibilityOffset || 0;
		  gem.floatOffset += floatSpeed;
		  const newY = gem.position.y + Math.sin(gem.floatOffset) * floatAmplitude;
		  const wanderSpeed = 0.1; 
		  gem.velocity.x += (Math.random() * 0.4 - 0.2) * (wanderSpeed + invincibilityDrift);
		  gem.velocity.y += (Math.random() - 0.5) * (wanderSpeed - gem.invincibilityFrames);
		  Matter.Body.setPosition(gem, { 
			x: gem.position.x + gem.velocity.x, 
			y: newY
		  });
		  if (gem.position.x < 0) {
			gem.velocity.x = -gem.velocity.x;
		  } else if (gem.position.x > CONFIG.CANVAS_WIDTH) {
			gem.velocity.x = -gem.velocity.x;
		  }
		  if (gem.position.y < 0) {
			gem.velocity.y = -gem.velocity.y;
		  } else if (gem.position.y > CONFIG.CANVAS_HEIGHT) {
			gem.velocity.y = -gem.velocity.y;
		  }
		  
		  gem.lifetime--;
		  if (gem.lifetime < 1) {
			this.expire(gem);
		  }
		  
		}
	  }
	}
	
	expire(gem) {
		game.physics.particleSystem.emit(gem.position.x, gem.position.y, 1, '#F91095', PuffParticle);
		game.physics.particleSystem.emit(gem.position.x, gem.position.y, 2, '#9201CB', PuffParticle);
		game.physics.particleSystem.emit(gem.position.x, gem.position.y, 3, '#F9DC05', PuffParticle);
		game.physics.particleSystem.emit(gem.position.x, gem.position.y, 4, '#92F830', PuffParticle);
		game.physics.particleSystem.emit(gem.position.x, gem.position.y, 5, '#0499FF', PuffParticle);
		
		this.remove(gem);
	}
	
	remove(gem) {
		gem.removeMe = true;
		if (gem !== undefined) {
			game.physics.toRemove.push(gem);
			game.physics.cleanupRemovedBodies();
			game.physics.bodies = game.physics.bodies.filter(b => b !== gem);
			
			Matter.World.remove(game.physics.world, gem);
		}
	}
	
    applyMagneticPull(gem) {
		let nearestBall;
		if (gem) {
			nearestBall = this.getNearestBondball();
		} else {
			nearestBall = this.getNearestBondball(gem);
		}
        if (nearestBall) {
            const attractionStrength = 2; // adjust this value for stronger or weaker pull
            const dx = nearestBall.x - gem.position.x;
            const dy = nearestBall.y - gem.position.y;
            //const distance = Math.sqrt(dx * dy);
			const distance = Math.sqrt(dx ** 2 + dy ** 2);
            gem.velocity.x += (dx / distance) * attractionStrength;
            gem.velocity.y += (dy / distance) * attractionStrength;
        }
    }

    getNearestBondball(gem) {
		let x = 0;
		let y = 0;
		if (gem) { x = gem.position.x; y = gem.position.y; }
		else { x = this.position.x; y = this.position.y; }
		const nearbyBodies = game.physics.spatialGridGems.queryNearby(x, y, CONFIG.SPIRAL_RADIUS);
        let nearest = null;
        let minDistance = Infinity;
        game.physics.cachedBondballLocations.forEach(bondball => {
            const dx = bondball.x - x;
            const dy = bondball.y - y;
            const distance = Math.sqrt(dx * dy);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = bondball;
            }
        });
        return nearest;
    }


    drawBody(ctx, body) {
        ctx.save();
                if (body.invincibilityFrames > 1) {
                        ctx.globalAlpha = 0.3;
                } else {
                        ctx.globalAlpha = 1;
                }
        ctx.drawImage(
            body.spritesheet, 
            body.spriteSheetX, 
            body.spriteSheetY, 
            body.spriteSize, 
            body.spriteSize, 
                        body.position.x - (body.size / 2), // Subtract half of the sprite size to center it
                        body.position.y - (body.size / 2), // Subtract half of the sprite size to center it
            body.size, 
            body.size
        );
                if (CONFIG.IS_DEBUG_MODE_ENABLED) {
                        ctx.fillStyle = 'red';
                        ctx.fillRect(
                                body.position.x - (body.size / 2), // Subtract half of the size to center it
                                body.position.y - (body.size / 2), // Subtract half of the size to center it
                                body.size,
                                body.size
                        );
                }
                ctx.globalAlpha = 1;
        ctx.restore();
    }
	getColorBasedOnScheduleAndOffset(scheduleCounter, colorOffset) {
		const fastschedule = scheduleCounter * 5;
		return colorTable[(fastschedule + colorOffset) % colorTable.length];
	}
    checkCollision(player) {
        // Collision detection with player
		/*
        if (!this.collided && 
            player.x < this.x + this.size &&
            player.x + player.width > this.x &&
            player.y < this.y + this.size &&
            player.y + player.height > this.y) {
            this.collided = true;
            this.collect();
        } */
    }

    collect() {
        // Handle what happens when the gem is collected
    }
	updateOld() {
		if (this.invincibilityFrames > 0) {
			this.invincibilityFrames--;
		}
        this.applyMagneticPull();
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
    }
	    drawOld(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.drawImage(
            this.spritesheet, 
            this.spriteSheetX, 
            this.spriteSheetY, 
            this.spriteSize, 
            this.spriteSize, 
            this.position.x, 
            this.position.y, 
            this.size, 
            this.size
        );
        ctx.restore();
    }
}