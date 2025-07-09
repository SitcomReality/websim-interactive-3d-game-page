class EncounterManager {
    constructor(composition) {
		this.musicComposition = composition;
		this.currentComposition = composition;
    }
	
	testResolveEncounter() {
        if (game.state.bondballs.length < 1 && game.physics.bondball.getBondballCount() === 0) {
            this.resolveEncounter(this.confluenceLevel >= 100);
        }
    }

    resolveEncounter(success) {
		if (game.inputHandler.autoLaunchIntervalId !== null) {
			this.endEncounter();
			return;
		}
        if (success) {
            game.victory();
        } else {
            game.state.harmony -= 10;
			if (game.state.harmony <= 0) {
				game.gameOver();
			}
			else {
				game.continueAfterLoss();
			}
        }
    }

    async nextEncounter() {
		
		game.physics.reset();
        game.state.encounterNumber++;
        game.state.confluenceLevel = 0;
        game.state.currentEncounter = null;
		
		
		
		for (let i = 0; i < game.state.charavatars.length; i++) {
			game.state.charavatars[i].ch_levelComplete = false;
		}
		game.scoreboard.updateRanks();
		
        game.state.bondballs = getShuffledArray(game.state.charavatars);
		game.weather.update();
		
		
		game.physics.trustblocks.generateNewColors();
		game.physics.trustblocks.createTrustblocks();
		
		
		// const dorianScale = ['D', 'E', 'F', 'G', 'A', 'B', 'C'];
		// const composition = new MusicComposition('dorian', dorianScale);
		//composition.compose();
		
		this.currentComposition  = new MusicComposition({})
		console.log(this.currentComposition);
		await game.musicManager.initialize(); // Ensure this is awaited
		game.musicManager.startEncounter(this.currentComposition);
    }
	
	endEncounter() {
		
		for (let i = 0; i < game.physics.bodies.length; i++) {
			game.physics.bodies[i].removeMe = true;
			game.physics.toRemove.push(game.physics.bodies[i]);
		}
		
		game.physics.trustblocks.destroyAllTrustblocks();
		
		for (let i = 0; i < game.physics.trustblocks.length; i++) {
			game.physics.trustblocks[i].removeMe = true;
			game.physics.toRemove.push(game.physics.trustblocks[i]);
		}
		
		for (let i = 0; i < game.physics.world.bodies.length; i++) {
			game.physics.world.bodies[i].removeMe = true;
			game.physics.toRemove.push(game.physics.world.bodies[i]);
		}
		
		for (let i = 0; i < game.physics.app.stage.children.length; i++) {
			game.physics.app.stage.children[i].removeMe = true;
			game.physics.app.stage.removeChild(game.physics.app.stage.children[i]);
			game.physics.toRemove.push(game.physics.app.stage.children[i]);
		}
		
		game.physics.cleanupRemovedBodies();
		game.victory();
	}
}