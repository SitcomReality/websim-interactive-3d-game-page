class GameState {
    constructor() {
        this.reset();
		this.bounceChance = 0;
        this.wrapChance = 0;
        this.bondballDropChance = 0;
        this.ballDamage = 100; // Default damage, assuming 100%
        this.ballWeight = 1.0; // Default weight
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        this.fps = 0;
		this.charavatars = [];
    }

    reset() {
        this.harmony = 100;
        this.selfConfidence = 0;
        this.encounterNumber = 1;
        this.confluenceLevel = 0;
        this.weatherConditions = { type: 'Sunny', effect: 'None' };
        this.inventory = {
            armor: null,
            weapon: null,
        };
        this.upgrades = [];
        this.currencies = { empathy: 0, understanding: 0 };
        this.currentEncounter = null;
        this.bondballs = this.charavatars;
        this.maxBondballs = CONFIG.DEFAULT_BONDBALLS;
        this.bondballsPerLaunch = 1;
        this.bottomEdgeBounceChance = 0;
        this.bottomEdgeWrapChance = 0;
        this.extraBondballDropChance = 0;
        this.bondballDamage = 100; // Default damage, assuming 100%
        this.bondballWeight = 1.0; // Default weight
    }


/*
    useBondball() {
        if (this.bondballs > 0) {
            this.bondballs--;
            return true;
        }
        return false;
    } */
	useBondball() {
        if (this.bondballs.length > 0) {
            return this.bondballs.pop();  // Removes the last item from the array
        }
        return false;
    }

    increaseConfluence(amount) {
        if (this.confluenceLevel < 100) {
            this.confluenceLevel = Math.min(this.confluenceLevel + amount, 100);
        } else {
            this.currencies.empathy += amount;
        }
    }
	
	updateFPS() {
        const now = performance.now();
        const delta = now - this.lastFrameTime;
        this.frameCount++;
        
        if (delta > 1000) { // Update once every second
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastFrameTime = now;
            
            // Update FPS counter on UI
            document.getElementById('fps-counter').textContent = `FPS: ${this.fps}`;
        }
    }
}