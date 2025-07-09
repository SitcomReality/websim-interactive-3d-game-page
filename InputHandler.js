class InputHandler {
    constructor(state, physics) {
        this.state = state;
        this.physics = physics;
        this.lastLaunchTime = 0;
		this.isAutoLaunchRunning = false;
		this.autoLaunchIntervalId = null;
		//this.launchInterval = setInterval(() => this.handleLaunch(), CONFIG.AUTODROPPER_AUTOLAUNCH_INTERVAL);
    }

    setupListeners() {
        document.getElementById('launcher').addEventListener('click', (e) => this.handleLaunch(e));
        document.getElementById('play-pause-button').addEventListener('click', () => game.togglePause());
        document.getElementById('new-game-button').addEventListener('click', () => game.startNewGame());
        document.getElementById('game-over-new-game-button').addEventListener('click', () => {
            game.ui.hideGameOverScreen();
            game.startNewGame();
        });
		document.getElementById('autolaunch-start').addEventListener('click', () => game.inputHandler.startAutoLaunch());
		document.getElementById('autolaunch-stop').hidden = true;
		document.getElementById('autolaunch-stop').addEventListener('click', () => game.inputHandler.stopAutoLaunch());
        //document.getElementById('continue-button').addEventListener('click', () => game.continueAfterVictory());
		document.getElementById('inp-hax-scorechange').addEventListener('click', () => changeScore(document.getElementById('inp-ch_id').value, document.getElementById('inp-scorechange').value));
		
		document.getElementById('add-ball-button').addEventListener('click', () => this.handleAddBallButton());
		
		document.getElementById('end-encounter-button').addEventListener('click', () => game.encounterManager.endEncounter());
    }
	
	handleAddBallButton() {
		const inpName = document.getElementById('add-ball-name');
		const inpColor = document.getElementById('add-ball-color');
		if (inpName.value.length > 0) {
			game.charavatar.createNew(inpName.value, inpColor.value);
			inpName.value = '';
		}
	}

    handleLaunch() {
        const currentTime = Date.now();
        if (currentTime - this.lastLaunchTime >= CONFIG.LAUNCH_COOLDOWN) {
			LaunchProjectile(this);
            this.lastLaunchTime = currentTime;
        }
    }
	  startAutoLaunch() {
		if (this.autoLaunchIntervalId === null) { 
		  this.autoLaunchIntervalId = setInterval(() => {
			this.handleLaunch();
		  }, CONFIG.AUTODROPPER_AUTOLAUNCH_INTERVAL);
		}
		document.getElementById('autolaunch-start').hidden = true;
		document.getElementById('autolaunch-stop').hidden = false;
	  }

	  stopAutoLaunch() {
		if (this.autoLaunchIntervalId !== null) {
		  clearInterval(this.autoLaunchIntervalId);
		  this.autoLaunchIntervalId = null; 
		}
		document.getElementById('autolaunch-stop').hidden = true;
		document.getElementById('autolaunch-start').hidden = false;
	  }

    openShop() {
        // Implement shop opening logic
    }
}