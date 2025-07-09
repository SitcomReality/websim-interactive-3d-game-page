class ProceduralGenerator {
    constructor(state) {
        this.state = state;
    }

    generateInitialEncounter() {
        this.state.currentEncounter = this.generateEncounter();
    }

    generateEncounter() {
        const friendTypes = ['Shy', 'Outgoing', 'Mysterious', 'Cheerful', 'Intellectual'];
        const type = friendTypes[Math.floor(Math.random() * friendTypes.length)];
        return new Encounter(type, this.state.encounterNumber * 10);
    }

    generateItem() {
        const items = ['Shield of Empathy', 'Sword of Understanding', 'Cloak of Patience'];
        return items[Math.floor(Math.random() * items.length)];
    }

    generateUpgrade() {
        const upgrades = ['Active Listening', 'Emotional Intelligence', 'Conflict Resolution'];
        return upgrades[Math.floor(Math.random() * upgrades.length)];
    }

    generateWeather() {
        const weathers = ['Sunny', 'Rainy', 'Windy', 'Foggy', 'Stormy'];
        const type = weathers[Math.floor(Math.random() * weathers.length)];
        const effects = {
            'Sunny': 'Particles move faster',
            'Rainy': 'Particles fall faster',
            'Windy': 'Particles drift sideways',
            'Foggy': 'Particles move slower',
            'Stormy': 'Random particle bursts'
        };
        return { type, effect: effects[type] };
    }

    generateTrustblockGrid() {
        const grid = [];
        for (let y = 0; y < CONFIG.GRID_HEIGHT; y++) {
            for (let x = 0; x < CONFIG.GRID_WIDTH; x++) {
                const type = this.getRandomTrustblockType();
                grid.push({
                    x: x * (CONFIG.TRUSTBLOCK_WIDTH * 1.5),
                    y: y * (CONFIG.TRUSTBLOCK_HEIGHT * 1.5),
                    type: type,
					health: CONFIG.TRUSTBLOCK_TYPES[type].maxHealth
                });
            }
        }
        return grid;
    }

    getRandomTrustblockType() {
        const rand = Math.random();
        if (rand < CONFIG.TRUSTBLOCK_TYPES.NORMAL.weight) {
            return 'NORMAL';
        } else if (rand < CONFIG.TRUSTBLOCK_TYPES.NORMAL.weight + CONFIG.TRUSTBLOCK_TYPES.INCOME.weight) {
            return 'INCOME';
        } else {
            return 'TREASURE';
        }
    }
}