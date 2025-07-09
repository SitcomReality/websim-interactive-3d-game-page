const bodyContainer = new PIXI.Container();
  
function pixiSetup() {
	PIXI.Assets.load('mouth.png').then((mouthSprite) => {
		const texture = mouthSprite.texture;
		const sprite = new PIXI.Sprite(texture);
		body.graphics.addChild(sprite);
	});
    bodyContainer.addChild(sprite);
        game.physics.initGraphics();
    game.physics.app.stage.addChild(bodyContainer); 
}



class Game {
    constructor() {
        this.state = new GameState();
        this.ui = new UIManager(this.state);
        this.proceduralGenerator = new ProceduralGenerator(this.state);
        this.physics = new PhysicsEngine(this.state, this.proceduralGenerator);
        this.weather = new WeatherSystem(this.state, this.proceduralGenerator);
        this.shop = new Shop(this.state);
        this.inputHandler = new InputHandler(this.state, this.physics);
        this.dropper = new Dropper(this.state, this.physics);
        this.paused = true;
        this.upgradeManager = new UpgradeManager(this.state);
		this.charavatar = new Charavatar(this.state);
		//this.backgroundCanvas = new BackgroundCanvas(this.state);
		this.scoreboard = new Scoreboard(this.state);
		this.rainbowGem = new RainbowGem(this.state);
		this.scheduler = new Scheduler(this.state);
		this.collisionResultsManager = new CollisionResultsManager(this.state);
		this.musicManager = new MusicManager(this.state, CONFIG.MUSIC_BPM, instrumentConfig);
		this.musicInstrumentManager = new MusicInstrumentManager();
		this.encounterManager = new EncounterManager(this.state);
		this.performanceMonitor = new PerformanceMonitor(this.state);
		this.scheduleCounter = 0;
		this.scheduleCounterLoopLength = 360;
		this.graphicCache = {};
    }

	firstLoadInit() {
		this.inputHandler.setupListeners();
		
		this.physics.initGraphics();

		  
		const charcolors = generateUniqueColors(CONFIG.RANDOM_INIT_CHARAVATARS)
		
		for (let i = 0; i < charcolors.length; i++) {

			this.charavatar.createNew(getRandomName(), charcolors[i]);
		}
		
		// Create eye texture
		const eyeGraphics = new PIXI.Graphics();
		eyeGraphics.beginFill(0xffffff); // White fill
		eyeGraphics.lineStyle(CONFIG.EYEBALL_STROKEWIDTH, CONFIG.EYEBALL_STROKESTYLE); // Black outline
		eyeGraphics.drawEllipse(0, 0, CONFIG.EYEBALL_WIDTH, CONFIG.EYEBALL_HEIGHT); // Draw ellipse
		eyeGraphics.endFill();
		this.graphicCache.eyeTexture = game.physics.app.renderer.generateTexture(eyeGraphics);

		// Create pupil texture
		const pupilGraphics = new PIXI.Graphics();
		pupilGraphics.beginFill(0x000000); // Black fill
		pupilGraphics.drawCircle(0, 0, CONFIG.EYEBALL_WIDTH * 0.5); // Draw circle
		pupilGraphics.endFill();
		this.graphicCache.pupilTexture = game.physics.app.renderer.generateTexture(pupilGraphics);

		
	}

    init() {
		
        this.state.reset();
		this.scheduleCounter = 0;
		this.physics.trustblocks.destroyAllTrustblocks();
		
		this.blockBreakSpriteRotations = setupRotatedImages(blockBreakSpritesheet); // Pre-render every 30 degrees rotation for block breaking sprites
		
		this.physics.reset();
        this.dropper.reset();
        this.ui.render();
        this.paused = true;
        document.getElementById('play-pause-button').textContent = 'Play';
		
		
		
		this.encounterManager.nextEncounter();
		
		this.physics.initGraphics();
		this.physics.app.stage.addChild(bodyContainer);
    }

    start() {
		// PIXI.Loader.shared
		  // .add('mouthSprite', '../mouth.png')
		  // .load(pixiSetup);
		  
        this.paused = false;
        document.getElementById('play-pause-button').textContent = 'Pause';
        this.loop();
    }

    loop(stepUpdate) {
        requestAnimationFrame(() => this.loop());
        if (!this.paused) {
            this.update();
			this.state.updateFPS();
			this.render();
        }
		if (stepUpdate) {
			this.paused = true;
		}
    }

    update() {
		
		
		
//const startTime = performance.now(); 
		
        this.physics.update();
		

		// this.performanceMonitor.start("backgroundCanvas.update");
		// this.backgroundCanvas.update();
		// this.performanceMonitor.end("backgroundCanvas.update");
		
		this.performanceMonitor.start("scoreboard.update");
		this.scoreboard.update(game.physics.engine.timing.timestamp);
		this.performanceMonitor.end("scoreboard.update");
		
        this.encounterManager.testResolveEncounter();
        //this.dropper.update();
		
		//this.musicManager.update();
		
		this.performanceMonitor.start("rainbowGem.updateGem");
		this.rainbowGem.updateGem();
		this.performanceMonitor.end("rainbowGem.updateGem");

		this.scheduleCounter++;
		if (this.scheduleCounter > this.scheduleCounterLoopLength) {
			this.scheduleCounter = 0;
			this.performanceMonitor.renderToHTML()
		} else {
			this.scheduler.runSchedule(this.scheduleCounter);
		}
		
		//this.checkEncounterOver();
		

    }

    render() {
		this.performanceMonitor.start("game.render");
        this.ui.render();
        this.physics.render();
        //this.dropper.render();
		this.performanceMonitor.end("game.render");
    }

    togglePause() {
        this.paused = !this.paused;
        document.getElementById('play-pause-button').textContent = this.paused ? 'Play' : 'Pause';
		
		GG_ALL_GAME_CONFIG.isPaused = !GG_ALL_GAME_CONFIG.isPaused;
		if (!GG_ALL_GAME_CONFIG.isPaused) requestAnimationFrame(renderColorField);
		
		if (this.paused) { this.musicManager.pause(); } else { this.musicManager.resume(); }
    }

	step() {
		this.paused = false;
		this.loop(true);
	}
    gameOver() {
        this.paused = true;
        this.ui.showGameOverScreen();
    }

    startNewGame() {
        this.init();
        this.start();
		GG_ALL_GAME_CONFIG.isPaused = false;
		requestAnimationFrame(renderColorField);
		Tone.start();
		document.getElementById('play-pause-button').textContent = 'Pause';
		document.getElementById('new-game-button').remove();
    }

    victory() {
		
		if (Math.random() > 0.5) {
			generateRandomHeading();
			console.log("random heading");
		} else {
			generateRidiculousHeading();
			console.log("ridiculous heading");
		}
		
		this.selfConfidence += 10;
        this.paused = true;
        this.ui.showVictoryScreen();
    }

    continueAfterVictory() {
        //this.proceduralGenerator.generateInitialEncounter();
        this.physics.reset();
		this.physics.world.gravity.y = CONFIG.PHYSICS_GRAVITY;
        this.dropper.reset();
		this.encounterManager.nextEncounter();
        this.ui.hideVictoryScreen();
        this.ui.render();
        this.paused = false;
    }
	continueAfterLoss() {
        //this.proceduralGenerator.generateInitialEncounter();
        this.physics.reset();
        this.dropper.reset();
		this.encounterManager.nextEncounter();
        this.ui.hideVictoryScreen();
        this.ui.render();
        this.paused = false;
    }
}