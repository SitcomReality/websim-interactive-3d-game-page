class PhysicsEngine {
    constructor(state, proceduralGenerator) {
        this.state = state;
        this.proceduralGenerator = proceduralGenerator;
        this.engine = Matter.Engine.create();
        this.world = this.engine.world;
        this.bodies = [];
		this.toRemove = [];
        
		this.trustblocks = new Trustblocks(this.state, this.proceduralGenerator, this.bodies, this.world);
		this.bondball = new Bondball(this.state, this.bodies, this.world, this.engine, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
		this.spatialGridGems = new SpatialGridGems();
        this.createBoundaries();
		this.cachedBondballLocations = [];
		this.cacheBondballLocations();
		// Initialize PixiJS Application
		this.app = new PIXI.Application({ width: CONFIG.CANVAS_WIDTH, height: CONFIG.CANVAS_HEIGHT, backgroundColor: 0x000000, view: document.getElementById('pixi-canvas') });
		this.particleSystem = new ParticleSystem(this.app);
		//document.getElementById('pixi-canvas').appendChild(this.app.view);
    }
	initGraphics() {
		this.bodies.forEach(body => {
            body.graphics = new PIXI.Graphics();
            this.app.stage.addChild(body.graphics);

            if (body.label === 'bondball' && gameSettings.displayCharNames && body.subLabel !== 'childball') {
                const textStyle = new PIXI.TextStyle({
                    fontFamily: CONFIG.BONDBALL_NAME_FONT_FAMILY,
                    fontSize: CONFIG.BONDBALL_NAME_FONT_SIZE,
                    fill: body.ch_color,
                    backgroundColor: body.ch_nameFrameBgColor,
                    padding: CONFIG.BONDBALL_NAME_FRAME_PADDING,
                });
                body.nameText = new PIXI.Text(body.nameDisplay.ch_name, textStyle);
                this.app.stage.addChild(body.nameText);
            }
			            // Add sprite for 'mouth' bodies
            if (body.label === 'mouth') {  // Assuming you want the mouth sprite on specific bodies
                const texture = PIXI.Loader.shared.resources['mouthSprite'].texture;
                const sprite = new PIXI.Sprite(texture);
                body.graphics.addChild(sprite); // Add sprite to the body's graphics object
            }

        });
	}
	updateGraphicsForBodies(bodies) {
        bodies.forEach(body => {
            if (!body.graphics) {  // Only create graphics if it doesn't exist
                body.graphics = new PIXI.Graphics();
                this.app.stage.addChild(body.graphics);

                if (body.label === 'bondball') {
                    const texture = PIXI.Assets.get('mouthSprite');
                    const sprite = new PIXI.Sprite(texture);
                    body.graphics.addChild(sprite);

                    // ... add other bondball-specific graphics (eyes, pupils, arms) ...
                                }
            }
        });
    }
	createBody(options) { 
			const body = Matter.Bodies.circle(options.x, options.y, options.radius, options);
			body.label = options.label;
			body.graphics = new PIXI.Graphics(); // Create graphics here
			this.app.stage.addChild(body.graphics); 
			// ... should other stuff be moved here?
	}
    // PixiJS Ticker for rendering and updates
	start() {
			this.app.ticker.add((delta) => {
					this.update(delta); // Update game logic
			});
	}	
    update() {
		game.performanceMonitor.start("Matter.Engine.update");
        Matter.Engine.update(this.engine);
		game.performanceMonitor.end("Matter.Engine.update");
		
		game.performanceMonitor.start("physics.checkCollisions");
        this.checkCollisions();
		game.performanceMonitor.end("physics.checkCollisions");
		
		game.performanceMonitor.start("bondball.cleanupBondballs");
        this.bondball.cleanupBondballs();
		game.performanceMonitor.end("bondball.cleanupBondballs");
		
		game.performanceMonitor.start("physics.cleanupRemovedBodies");
        this.cleanupRemovedBodies();
		game.performanceMonitor.end("physics.cleanupRemovedBodies");
		
		game.performanceMonitor.start("ball cache/ gem grid");
		this.cacheBondballLocations();
		this.spatialGridGems.clear();  // Clear the grid each frame to update positions
		game.performanceMonitor.end("ball cache/ gem grid");
		
		game.performanceMonitor.start("particleSystem.update");
		this.particleSystem.update();
		game.performanceMonitor.end("particleSystem.update");

		game.performanceMonitor.start("do grid update");
        // Update the grids with current positions of entities
        const validBodies = this.bodies.filter(b => b !== undefined); // Filter out undefined values
        validBodies.forEach(body => {
            if (body.label === 'trustblock') {
                //this.spatialGrid.addToGrid(body);
            } else if (body.label === 'rainbow-gem') {
                this.spatialGridGems.addToGrid(body);
            }
        });
		game.performanceMonitor.end("do grid update");
		
		game.performanceMonitor.start("updateGraphicsForBodies");
		this.updateGraphicsForBodies(this.bodies.filter(body => !body.graphics)); 
		this.bodies.forEach(body => {
			// Update graphics
			body.graphics.position.set(body.position.x, body.position.y);
			body.graphics.rotation = body.angle;
			// Update text position if applicable
			if (body.nameText) {
				body.nameText.position.set(
				  body.position.x,
				  body.position.y + CONFIG.BONDBALL_NAME_Y_POSITION
				);
			}
		});
		game.performanceMonitor.end("updateGraphicsForBodies");
		 
    }
	render() {
		//this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		const sortedBodies = [...this.bodies, ...this.trustblocks.bodies].sort((a, b) => a.zIndex - b.zIndex);
		 // render fills for most things
		sortedBodies.forEach(body => {
			if (body instanceof PIXI.Sprite) { // Check if it's a Pixi sprite (eye or pupil)
			// Handle Pixi sprite rendering (no need for vertices or drawPolygon)
			// ... (Update position, scale, etc. if needed)
			} else { // It's a Matter.js body
				const graphics = body.graphics;
				if (!graphics || body.removeMe) { 
					return; // nothing to render
				}
				  graphics.clear();

				  // Draw shapes based on body label and properties
				  if (body.label === 'bondball') {
					if (body.strokeWidth > 0) {
					  graphics.lineStyle(body.strokeWidth, body.strokeStyle);
					}
					graphics.beginFill(body.render.fillStyle);
					graphics.drawCircle(0, 0, body.circleRadius);
					graphics.endFill();
				  } else {
					// For polygons or other shapes
					if (body.strokeWidth > 0) {
					  graphics.lineStyle(body.strokeWidth, body.strokeStyle);
					}
					if (body.vertices) {
						graphics.beginFill(body.render.fillStyle);
						graphics.drawPolygon(body.vertices.map(v => new PIXI.Point(v.x - body.position.x, v.y - body.position.y)));
						graphics.endFill();
					}
				  }

				  // Apply any filters or effects if necessary
				  if (body.label === 'rainbow-gem') {
					  
					const color = game.rainbowGem.getColorBasedOnScheduleAndOffset(game.scheduleCounter, body.colorOffset);
					const glowFilter = new PIXI.filters.GlowFilter({ color: color, distance: 15, outerStrength: 2 });
					graphics.filters = [glowFilter];
				  } else {
					graphics.filters = null; // Remove filters if not needed
				  }
			}
		});
		
			/* if (body.label !== 'eyeball' && body.label !== 'pupil' && body.label !== 'rainbow-gem') {
				
				this.ctx.beginPath();
				this.drawShape(body);

				this.ctx.fillStyle = body.render.fillStyle;

				this.ctx.fill();
				this.ctx.closePath();
				if (body.label === 'trustblock') {
					this.ctx.save();
					this.ctx.clip();
					if (body.damageLevel > 0 && body.rotatedSprite) {
						this.ctx.globalAlpha = 1;
						this.ctx.drawImage(
							body.rotatedSprite,
							body.position.x - CONFIG.TRUSTBLOCK_WIDTH / 2,
							body.position.y - CONFIG.TRUSTBLOCK_HEIGHT / 2,
							CONFIG.TRUSTBLOCK_WIDTH, CONFIG.TRUSTBLOCK_HEIGHT
						);
					}
					this.ctx.restore();
				}
				if (body.mouth) {
					this.ctx.save();
					this.ctx.translate(body.mouth.x, body.mouth.y);
					this.ctx.scale(1, -1);
					this.ctx.rotate(-body.angle);
					this.ctx.drawImage(
						mouthSpritesheet,
						body.mouth.image.x, body.mouth.image.y,
						body.mouth.image.width, body.mouth.image.height,
						-body.mouth.width / 2,
						-body.mouth.height / 2,
						body.mouth.width,
						body.mouth.height
					);
					this.ctx.restore();
				}
			}
		});
		// render strokes or outlines for eyes and bondballs
		sortedBodies.forEach(body => {
			if (body.label === 'eyeball' || body.label === 'bondball' || body.label === 'childball') {
				this.ctx.globalAlpha = 1;
				this.ctx.beginPath();
				this.drawShape(body);
				if (body.strokeWidth > 0) {	
					this.ctx.strokeStyle = body.strokeStyle;
					this.ctx.lineWidth = body.strokeWidth;
					this.ctx.stroke();
				}
				this.ctx.closePath();
			}
		});
		 // render fills for eyeballs and pupils
		sortedBodies.forEach(body => {
			if (body.label === 'eyeball' || body.label === 'pupil') {
				this.ctx.beginPath();
				this.drawShape(body);
				this.ctx.fillStyle = body.render.fillStyle;
				this.ctx.fill();
				this.ctx.closePath();
			}
		});
		// render gems
		sortedBodies.forEach(body => {
			if (body.label === 'rainbow-gem') {
				
			}
		});
		// render strokes or outlines for everything else
		sortedBodies.forEach(body => {
			if (body.label !== 'eyeball' && body.label !== 'bondball' && body.label !== 'rainbow-gem' && body.subLabel !== 'childball' && body.label !== 'barrier') {
				this.ctx.beginPath();
				this.drawShape(body);
				if (body.strokeWidth > 0) {	
					this.ctx.strokeStyle = body.strokeStyle;
					this.ctx.lineWidth = body.strokeWidth;
					this.ctx.stroke();
				}
				this.ctx.closePath();
			}
		});
		
		// Optional: Apply effects like glow for specific types
		sortedBodies.forEach(body => {
			if (body.label === 'rainbow-gem') {
				//const fastschedule = Math.floor(game.scheduleCounter % 360);
				const fastschedule = game.scheduleCounter * 5;
				const color = colorTable[(fastschedule + body.colorOffset) % colorTable.length];
				this.ctx.shadowColor = color;
				this.ctx.shadowBlur = 20;
				game.rainbowGem.drawBody(this.ctx, body);
				this.ctx.shadowBlur = 0;
				this.ctx.closePath();
			}
		}); 
		// render the charavatar names near the balls
		sortedBodies.forEach(body => {
			if (body.label === 'bondball' && gameSettings.displayCharNames && body.subLabel !== 'childball') {
				const ch_name = body.nameDisplay.ch_name;
				const fontSize = CONFIG.BONDBALL_NAME_FONT_SIZE;
				const padding = CONFIG.BONDBALL_NAME_FRAME_PADDING;
				const fontFamily = CONFIG.BONDBALL_NAME_FONT_FAMILY;
				const nameFrameBgColor = body.ch_nameFrameBgColor;
				this.ctx.font = `${fontSize}px Arial`;
				const textWidth = this.ctx.measureText(ch_name).width;
				const frameWidth = textWidth + padding * 2;
				const frameHeight = fontSize + padding * 2;
				const frameX = body.position.x - frameWidth / 2;
				const frameY = Math.min(CONFIG.CANVAS_HEIGHT, Math.max(0,body.position.y + CONFIG.BONDBALL_NAME_Y_POSITION));
				this.ctx.fillStyle = nameFrameBgColor;
				this.ctx.fillRect(frameX, frameY, frameWidth, frameHeight);
				this.ctx.fillStyle = body.ch_color;
				this.ctx.textAlign = 'center';
				this.ctx.textBaseline = 'middle';
				this.ctx.fillText(ch_name, body.position.x, frameY + frameHeight / 2);
			}
		}); */
	}
	drawShape(body) {
		const vertices = body.vertices;
		this.ctx.moveTo(vertices[0].x, vertices[0].y);
		for (let j = 1; j < vertices.length; j++) {
			this.ctx.lineTo(vertices[j].x, vertices[j].y);
		}
		this.ctx.lineTo(vertices[0].x, vertices[0].y);
	}
	createBoundaries() {
		const wallHeight = CONFIG.CANVAS_HEIGHT * 3; // Height of the tall walls
		const leftWall = Matter.Bodies.rectangle(10, CONFIG.CANVAS_HEIGHT / 2, 10, wallHeight, { isStatic: true }); // Very tall left wall
		const rightWall = Matter.Bodies.rectangle(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT / 2, 10, wallHeight, { isStatic: true }); // Very tall right wall
		const ceiling = Matter.Bodies.rectangle(CONFIG.CANVAS_WIDTH / 2, -wallHeight / 2, CONFIG.CANVAS_WIDTH, 10, { isStatic: true }); // Ceiling aligned with the top of the tall walls
		Matter.World.add(this.world, [leftWall, rightWall, ceiling]);
	}
	cacheBondballLocations() {
        this.cachedBondballLocations = this.getBondballLocations();
    }
    getBondballLocations() {
        return this.bodies.filter(body => body.label === 'bondball').map(bondball => ({
            x: Math.round(bondball.position.x),
            y: Math.round(bondball.position.y)
        }));
    }
	isOverlapping(body1, body2) {
		const bounds1 = body1.bounds;
		const bounds2 = body2.bounds;
		const isOverlappingX = bounds1.min.x <= bounds2.max.x && bounds1.max.x >= bounds2.min.x;
		const isOverlappingY = bounds1.min.y <= bounds2.max.y && bounds1.max.y >= bounds2.min.y;
		return isOverlappingX && isOverlappingY;
	}
	checkCollisions() {
		game.collisionResultsManager.handleCollision();
	}
    cleanupRemovedBodies() {
		this.bodies = this.bodies.filter(body => !body.removeMe);
        this.toRemove.forEach(body => {
			if (body) {
				this.app.stage.removeChild(body.graphics);
				// If you have other associated display objects like text
				this.app.stage.removeChild(body.nameText);
				// Proceed to remove the body from your physics world and bodies array
				if (body.graphics) { body.graphics.clear(); }
				Matter.World.remove(this.world, body);
				this.trustblocks.bodies = this.trustblocks.bodies.filter(b => b !== body);
				this.bodies = this.bodies.filter(b => b !== body);
				this.world.bodies = this.world.bodies.filter(b => b !== body);
				this.app.stage.children = this.app.stage.children.filter(b => b !== body);
				this.app.stage.removeChild(body);
			}

        });
        this.toRemove = [];
    }
    reset() {
		const trustblocks = this.bodies.filter(b => b.label === 'trustblock');
		trustblocks.forEach(trustblock => {
			trustblock.removeMe = true;
		});
		Matter.Composite.clear(this.world, false);
        Matter.World.clear(this.world, false, true);
		this.trustblocks.clearGrid();
		this.world.bodies = [];
		this.particleSystem.reset();
        this.bodies = [];
		this.trustblocks = new Trustblocks(this.state, this.proceduralGenerator, this.bodies, this.world);
        this.createBoundaries();
    }
}