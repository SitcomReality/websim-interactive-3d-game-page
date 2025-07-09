function updateRotatedSprite(trustblock) {
	if (trustblock.damageLevel > 5) {
		console.log("Error. Trustblock with ID " +trustblock.id + " has invalid damageLevel ("+trustblock.damageLevel+")");
		console.log("The trustblock has "+trustblock.health+" health.");
		console.log("[trustblock.removeMe]: "+[trustblock.removeMe]);
		return;
	}
	if (game.blockBreakSpriteRotations[trustblock.initialDamageTexture][trustblock.damageLevel] === undefined) {
		console.log("Error: game.blockBreakSpriteRotations[trustblock.initialDamageTexture][trustblock.damageLevel] === undefined");
		console.log(trustblock);
		console.log("[trustblock.id]: "+[trustblock.id]);
		console.log("[trustblock.initialDamageTexture]: "+[trustblock.initialDamageTexture]);
		console.log("[trustblock.damageLevel]: "+[trustblock.damageLevel]);
		console.log("[trustblock.health]: "+[trustblock.health]);
		console.log("[trustblock.removeMe]: "+[trustblock.removeMe]);
		return;
	}
    if (trustblock.damageLevel > 0 && trustblock.initialDamageTexture !== undefined) {
		trustblock.rotatedSprite = game.blockBreakSpriteRotations[trustblock.initialDamageTexture][trustblock.damageLevel][trustblock.damageTextureRotation];
    } else {
        trustblock.rotatedSprite = null; // No damage, no sprite
    }
}

let trustblockCounter = 0;
class Trustblocks {
    constructor(state, proceduralGenerator, bodies, world) {
        this.state = state;
        this.trustblockGrid = [];
        this.grid = [];
        this.proceduralGenerator = proceduralGenerator;
        this.bodies = bodies; // Direct reference to the bodies array
        this.world = world; // Direct reference to the Matter.js world
        this.spatialGrid = new SpatialGrid(CONFIG.GRID_CELL_SIZE);
		this.tbid = trustblockCounter;
		this.damageLevel = 0; // 1 to 4 applies damage textures, higher is more damaged
		this.damageTexture = 1; 
		this.damageTextureRotation = 0;
		this.trustblockFillColor = { NORMAL: CONFIG.TRUSTBLOCK_TYPES['NORMAL'].color, INCOME: CONFIG.TRUSTBLOCK_TYPES['INCOME'].color, TREASURE: CONFIG.TRUSTBLOCK_TYPES['TREASURE'].color };
		this.levelMap = new LevelMap(2, 2); // Example: 2 vertical and 2 horizontal barriers
    }
	
	generateNewColors() {
		this.trustblockFillColor.NORMAL = getRandomCoolerDarkerColor(0.6);
		console.log(this.trustblockFillColor.NORMAL);
		this.trustblockFillColor.INCOME = getRandomCoolerDarkerColor(0.8);
		console.log(this.trustblockFillColor.INCOME);
		this.trustblockFillColor.TREASURE = getRandomCoolDarkColor(0.4);
		console.log(this.trustblockFillColor.TREASURE);
	}
	
    createTrustblocks() {
        const levelData = this.levelMap.generate();
        this.grid = levelData.grid;
        const barriers = levelData.barriers;
        const totalGridWidth = CONFIG.GRID_WIDTH * (CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X);
        const offsetX = ((CONFIG.CANVAS_WIDTH - totalGridWidth) / 2) - (CONFIG.TRUSTBLOCK_WIDTH / 2) - (CONFIG.PADDING_X / 2);
        const offsetY = (CONFIG.CANVAS_HEIGHT - CONFIG.GRID_HEIGHT * (CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y)) / 2;
		//const context = game.physics.canvas.getContext('2d');

        this.grid.forEach(block => {
            let trustblock;

            if (block.type === 'INCOME') {
                // Create a rotated square (diamond shape)
                trustblock = this.createDiamondShape(offsetX + block.x + CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X,
                                                     offsetY + block.y + CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y);
            } else if (block.type === 'TREASURE') {
                // Create an octagon
                trustblock = this.createOctagonShape(offsetX + block.x + CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X,
                                                      offsetY + block.y + CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y);
            } else {
                // Default rectangle for NORMAL type
                trustblock = Matter.Bodies.rectangle(
                    offsetX + block.x + CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X,
                    offsetY + block.y + CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y,
                    CONFIG.TRUSTBLOCK_WIDTH,
                    CONFIG.TRUSTBLOCK_HEIGHT,
                    {
                        isStatic: true,
						collisionFilter: {
							category: 0x0001,
							mask: 0x0003
						},
                    }
                );
            }
			
			trustblock.label = 'trustblock';
			trustblock.render = {
				fillStyle: this.getTrustblockColor(block.type)
			};
			trustblock.blockType = block.type;
			trustblock.restitution = this.getTrustblockRestitution(block.type);
			trustblock.createdAt = game.physics.engine.timing.timestamp;
			trustblock.health = CONFIG.TRUSTBLOCK_TYPES[block.type].maxHealth + Math.floor(CONFIG.TRUSTBLOCK_TYPES[block.type].maxHealthGainPerDifficultyLevel * game.state.encounterNumber);
			trustblock.damageLevel = this.damageLevel;
			trustblock.damageTextureRotation = Math.floor(getRandomRotationIn30Degrees());
			trustblock.damageLevel = 0; // start at 0. damageLevels are either 0 or 1-4
			trustblock.initialDamageTexture = Math.floor(Math.random() * 2); // Select which spritesheet row to use for damage textures
			trustblock.damageTextureRotation = Math.floor(Math.random() * 12); // The index of the pre-cached off-canvas rotated spritesheet made by setupRotatedImages()
			trustblock.rotatedSprite = null;
			trustblock.tbid = trustblockCounter;
			trustblockCounter++;

            this.bodies.push(trustblock);
            Matter.World.add(this.world, trustblock);
            this.spatialGrid.add(trustblock.position.x, trustblock.position.y, trustblock);
        });
		barriers.forEach(barrier => {
			let isVertical = false;
			if (barrier.width < barrier.height) {
				isVertical = true;
			}
            const barrierBody = Matter.Bodies.rectangle(
                offsetX + CONFIG.TRUSTBLOCK_WIDTH + barrier.x + barrier.width / 2,
                offsetY + CONFIG.TRUSTBLOCK_HEIGHT + barrier.y + barrier.height / 2,
                barrier.width,
                barrier.height,
                {
                    isStatic: true,
                    collisionFilter: {
                        category: 0x0001,
                        mask: 0x0003
                    },
                    label: 'barrier',
                    fillStyle: function(ctx) {
                    let gradient;
                    if (isVertical) {
                        gradient = ctx.createLinearGradient(0, 0, 0, barrier.height);
                    } else {
                        gradient = ctx.createLinearGradient(0, 0, barrier.width, 0);
                    }
                    gradient.addColorStop(0, '#444444');
                    gradient.addColorStop(1, '#888888');
                    return gradient;
                },
					isVertical: isVertical,
                }
            );
            this.bodies.push(barrierBody);
            Matter.World.add(this.world, barrierBody);
            this.spatialGrid.add(barrierBody.position.x, barrierBody.position.y, barrierBody);
        });
    }

    createDiamondShape(x, y) {
        const size = CONFIG.TRUSTBLOCK_WIDTH; // Use the width as the size
        const vertices = [
            { x: x, y: y - size / 2 }, // top
            { x: x + size / 2, y: y }, // right
            { x: x, y: y + size / 2 }, // bottom
            { x: x - size / 2, y: y }  // left
        ];

        return Matter.Bodies.fromVertices(x, y, vertices, {
            isStatic: true,
            label: 'trustblock',
            render: {
                fillStyle: this.getTrustblockColor('INCOME')
            },
            blockType: 'INCOME',
            restitution: this.getTrustblockRestitution('INCOME'),
            createdAt: game.physics.engine.timing.timestamp,
            health: CONFIG.TRUSTBLOCK_TYPES['INCOME'].maxHealth
        });
    }

    createOctagonShape(x, y) {
        const size = CONFIG.TRUSTBLOCK_WIDTH; // Use the width as a reference size
        const vertices = [];
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI / 4) * i; // 45 degrees
            vertices.push({
                x: x + size * Math.cos(angle) / 1.5, // 1.5 to scale down
                y: y + size * Math.sin(angle) / 1.5
            });
        }

        return Matter.Bodies.fromVertices(x, y, vertices, {
            isStatic: true,
            label: 'trustblock',
            render: {
                fillStyle: this.getTrustblockColor('TREASURE')
            },
            blockType: 'TREASURE',
            restitution: this.getTrustblockRestitution('TREASURE'),
            createdAt: game.physics.engine.timing.timestamp,
            health: CONFIG.TRUSTBLOCK_TYPES['TREASURE'].maxHealth
        });
    }
	destroyAllTrustblocks() {
        this.clearGrid();
    }
	
	clearGrid() {
		this.grid = [];
		this.bodies.forEach(body => {
			if (body.label === 'trustblock') {
				Matter.World.remove(this.world, body);
			}
		});
		this.bodies = this.bodies.filter(body => body.label !== 'trustblock');
		this.spatialGrid.clear();
	}

    getTrustblockColor(type) {
        switch (type) {
            case 'NORMAL': return this.trustblockFillColor.NORMAL;
            case 'INCOME': return this.trustblockFillColor.INCOME;
            case 'TREASURE': return this.trustblockFillColor.TREASURE;
            default: return CONFIG.TRUSTBLOCK_TYPES['NORMAL'].color;
        }
    }
	getTrustblockRestitution(type) {
        switch (type) {
            case 'NORMAL': return CONFIG.TRUSTBLOCK_TYPES['NORMAL'].restitution;
            case 'INCOME': return CONFIG.TRUSTBLOCK_TYPES['INCOME'].restitution;
            case 'TREASURE': return CONFIG.TRUSTBLOCK_TYPES['TREASURE'].restitution;
            default: return CONFIG.TRUSTBLOCK_TYPES['NORMAL'].restitution;
        }
    }
}