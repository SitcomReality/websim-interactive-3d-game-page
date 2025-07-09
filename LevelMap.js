class LevelMap {
    constructor(numberOfVerticalBarriers, numberOfHorizontalBarriers) {
        this.grid = [];
        this.barriers = [];
        this.numberOfVerticalBarriers = numberOfVerticalBarriers;
        this.numberOfHorizontalBarriers = numberOfHorizontalBarriers;
    }

    generate() {
        // First, generate the basic grid
        this.generateBasicGrid();

        // Then, add barriers
        this.addBarriers();

        // Finally, remove trustblocks that overlap with barriers
        this.removeOverlappingTrustblocks();

        return {
            grid: this.grid,
            barriers: this.barriers
        };
    }

    generateBasicGrid() {
        for (let y = 0; y < CONFIG.GRID_HEIGHT; y++) {
            for (let x = 0; x < CONFIG.GRID_WIDTH; x++) {
                const type = game.proceduralGenerator.getRandomTrustblockType();
                this.grid.push({
                    x: x * (CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X),
                    y: y * (CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y),
                    type: type,
                    health: CONFIG.TRUSTBLOCK_TYPES[type].maxHealth
                });
            }
        }
    }

    addBarriers() {
        for (let i = 0; i < this.numberOfVerticalBarriers; i++) {
            this.addBarrier(true);
        }
        for (let i = 0; i < this.numberOfHorizontalBarriers; i++) {
            this.addBarrier(false);
        }
    }

    addBarrier(isVertical) {
        const maxLength = isVertical ? CONFIG.GRID_HEIGHT / 2 : CONFIG.GRID_WIDTH / 4;
		//const minLength = isVertical ? (CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y) * 2 : (CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X) * 2;
        const myLength = Math.floor(Math.random() * maxLength) + 3;
        
        let x, y;
        if (isVertical) {
            x = Math.floor(Math.random() * CONFIG.GRID_WIDTH);
            y = Math.floor(Math.random() * (CONFIG.GRID_HEIGHT - myLength));
        } else {
            x = Math.floor(Math.random() * (CONFIG.GRID_WIDTH - myLength));
            y = Math.floor(Math.random() * CONFIG.GRID_HEIGHT);
        }

        const width = isVertical ? CONFIG.TRUSTBLOCK_WIDTH : myLength * (CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X) - CONFIG.PADDING_X;
        const height = isVertical ? myLength * (CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y) - CONFIG.PADDING_Y : CONFIG.TRUSTBLOCK_HEIGHT;
		
		const render = { fillColor: getRandomCoolDarkColor(0.4) };

        this.barriers.push(new Barrier(
            x * (CONFIG.TRUSTBLOCK_WIDTH + CONFIG.PADDING_X),
            y * (CONFIG.TRUSTBLOCK_HEIGHT + CONFIG.PADDING_Y),
            width,
            height,
            isVertical,
			render
        ));
    }

    removeOverlappingTrustblocks() {
        this.grid = this.grid.filter(block => {
            return !this.barriers.some(barrier => {
                return (block.x < barrier.x + barrier.width &&
                        block.x + CONFIG.TRUSTBLOCK_WIDTH > barrier.x &&
                        block.y < barrier.y + barrier.height &&
                        block.y + CONFIG.TRUSTBLOCK_HEIGHT > barrier.y);
            });
        });
    }

    getRandomTrustblockType() {
        console.log("Error: trying to use non-existent method in LevelMap.js. Use getRandomTrustblockType from proceduralGenerator.");
    }
}