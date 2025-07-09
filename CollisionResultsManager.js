class CollisionResultsManager {
	constructor(state) {
		this.state;
	}
	handleCollision() {
		const bondballs = game.physics.bodies.filter(b => b.label === 'bondball' || b.label === 'childball');
		const trustblocks = game.physics.bodies.filter(b => b.label === 'trustblock' && !b.removeMe);
		const rainbowgems = game.physics.bodies.filter(b => b.label === 'rainbow-gem');
		// Check for bondball to bondball collisions
		for(let i = 0; i < bondballs.length; i++) {
			for(let j = i + 1; j < bondballs.length; j++) {
				const bondballA = bondballs[i];
				const bondballB = bondballs[j];
				const midpointX = (bondballA.position.x + bondballB.position.x) / 2;
				const midpointY = (bondballA.position.y + bondballB.position.y) / 2;
				if (Matter.Collision.collides(bondballA, bondballB)) {
					if (bondballA.ch_id !== bondballB.ch_id) { // check to make sure this isn't a parent/child collision
						bondballA.recentlyBounced = true;
						bondballB.recentlyBounced = true;
						bondballA.bounceTime = game.physics.engine.timing.timestamp; 
						bondballB.bounceTime = game.physics.engine.timing.timestamp;
						game.physics.bondball.pupilAngleTowards(bondballA, bondballB.position.x, bondballB.position.y, 4000);
						game.physics.bondball.pupilAngleTowards(bondballB, bondballA.position.x, bondballA.position.y, 4000);

						//game.physics.particleSystem.emit(midpointX, midpointY, 4, '#7b7b7b', PuffParticle);
						//game.physics.particleSystem.emit(midpointX, midpointY, 1, bondballA.ch_color, PuffParticle);
						//game.physics.particleSystem.emit(midpointX, midpointY, 1, bondballB.ch_color, PuffParticle);
						game.physics.particleSystem.emit(((bondballB.position.x + bondballA.position.x) / 2), ((bondballB.position.y + bondballA.position.y) / 2), 2, bondballA.ch_color, SparkParticle);
						game.physics.particleSystem.emit(((bondballB.position.x + bondballA.position.x) / 2), ((bondballB.position.y + bondballA.position.y) / 2), 2, bondballB.ch_color, SparkParticle);
						
						
						
						// if (!game.musicManager.handleMusicEvent('percussion')) {
							// sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
						// }
					}
				}
			}
		}
		// Check for collisions with trustblocks or gems
		bondballs.forEach(bondball => {
			const nearbyTrustblocks = game.physics.trustblocks.spatialGrid.getNearby(bondball.position.x, bondball.position.y);
			const trustblockCollisions = Matter.Query.collides(bondball, nearbyTrustblocks);
			const nearbyRainbowGems = game.physics.spatialGridGems.queryNearby(bondball.position.x, bondball.position.y, 100);
			const rainbowGemCollisions = Matter.Query.collides(bondball, nearbyRainbowGems);
			//console.log(this.spatialGridGems);
			//if (nearbyRainbowGems.length > 0) { console.log(nearbyRainbowGems); }
			//if (nearbyTrustblocks.length > 0) { console.log(nearbyTrustblocks); }
			//console.log(nearbyTrustblocks);
			
			rainbowGemCollisions.forEach(collision => {
				const { bodyA, bodyB } = collision;
				const rainbowgem = bodyA.label === 'rainbow-gem' ? bodyA : (bodyB.label === 'rainbow-gem' ? bodyB : null);
				const bondball = rainbowgem === bodyA ? bodyB : bodyA;
				if (rainbowgem && !rainbowgem.removeMe) {
					if (rainbowgem.invincibilityFrames < 1) {
						
						

						
						game.state.charavatars[bondball.ch_id].ch_score += 5;
						
						game.physics.particleSystem.emit(rainbowgem.position.x, rainbowgem.position.y, 30, getRandomLuminantHueHex(), PrismaticSplinterParticle);
						game.physics.particleSystem.emitMagnetic(rainbowgem.position.x, rainbowgem.position.y, 5, bondball.ch_color, CONFIG.CANVAS_WIDTH + 10, (Math.floor(Math.random() * 15) + Math.min(game.state.charavatars[bondball.ch_id].currentRank * 40, 800)));
						
						game.rainbowGem.remove(rainbowgem);
						
						
						// if (!game.musicManager.handleMusicEvent('lead')) {
							// sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
						// }
						
					}					
				}
			}); 
			trustblockCollisions.forEach(collision => {
				const { bodyA, bodyB } = collision;
				
				const trustblock = bodyA.label === 'trustblock' ? bodyA : (bodyB.label === 'trustblock' ? bodyB : null);
				const barrier = bodyA.label === 'barrier' ? bodyA : (bodyB.label === 'barrier' ? bodyB : null);

				if (trustblock && !trustblock.removeMe) {
					
					
					if (game.musicManager.getTimeToNextBeat() < 0.1) {
						this.handleTrustblockCollision(bondball, trustblock);
						sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
					}
					
					// if (!game.musicManager.handleMusicEvent('percussion')) {
						// sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
					// }
				}

				if (barrier) {
					this.handleBarrierCollision(bondball, barrier);
					
					if (game.musicManager.getTimeToNextBeat() < 0.1) {
						this.handleTrustblockCollision(bondball, barrier);
						sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
					}
					
					// if (!game.musicManager.handleMusicEvent('percussion')) {
						// sounds[CONFIG.SOUND_BONDBALL_HITTING_BONDBALL].play();
					// }
				}
				
			});
		});
	}
	handleBarrierCollision(bondball, trustblock) {
		let impulseX = 0;
		let impulseY = 0;
		if (!trustblock.isVertical || Math.abs(bondball.velocity.x) < 2) {
			impulseX = Math.random() * 25 + 15;
			if (bondball.velocity.x < 0) {
				impulseX = -impulseX;
			}
		}
		if (bondball.velocity.y > 0) {
			impulseY = bondball.velocity.y / 2;
		}
		
		const newVelocityX = bondball.velocity.x + impulseX;
		const newVelocityY = bondball.velocity.y + impulseY;
		bondball.velocity = { x: newVelocityX, y: bondball.velocity.y - 10 };
		
		const collisionCenterX = (trustblock.position.x + bondball.position.x) / 2
		const collisionCenterY = (trustblock.position.y + bondball.position.y) / 2
		game.physics.particleSystem.emit(collisionCenterX, collisionCenterY, 4, bondball.ch_color, SparkParticle);
		
		const angle = (Math.random() * 0.6 * 2 - 0.6) * Math.PI / 180;
        Matter.Body.setAngle(bondball, angle);
	}
	handleTrustblockCollision(bondball, trustblock) {
		let textParticleAmount = 0;
		bondball.recentlyBounced = true;
		
		const collisionCenterX = (trustblock.position.x + bondball.position.x) / 2;
		const collisionCenterY = (trustblock.position.y + bondball.position.y) / 2;
		
		// Check if the trustblock has run out of health
		if (trustblock.health <= 0) {
			// The block should be destroyed
			if (trustblock.removeMe === true) {
				return; // Double check if this has been removed since the if statement that got us here
			}
			if (bondball.mostRecentCollision === trustblock && game.physics.engine.timing.timestamp < bondball.bounceTime + 10) {
				return;
			}
			bondball.mostRecentCollision = trustblock;
			trustblock.mostRecentCollision = bondball;
			bondball.bounceTime = game.physics.engine.timing.timestamp; 
			
			// Destroy the block
			trustblock.removeMe = true;
			game.physics.toRemove.push(trustblock);
			game.physics.cleanupRemovedBodies();
			Matter.World.remove(game.physics.world, trustblock);
			// if (trustblock.blockType === 'INCOME') {
				// textParticleAmount = Math.floor(Math.random() * (CONFIG.TRUSTBLOCK_TYPES.INCOME.currencyMax - CONFIG.TRUSTBLOCK_TYPES.INCOME.currencyMin + 1)) + CONFIG.TRUSTBLOCK_TYPES.INCOME.currencyMin;
			// } else if (trustblock.blockType === 'TREASURE') {
				// textParticleAmount = Math.floor(Math.random() * (CONFIG.TRUSTBLOCK_TYPES.TREASURE.currencyMax - CONFIG.TRUSTBLOCK_TYPES.TREASURE.currencyMin + 1)) + CONFIG.TRUSTBLOCK_TYPES.TREASURE.currencyMin;
			// } else {
				// textParticleAmount = CONFIG.TRUSTBLOCK_TYPES.NORMAL.confluenceIncrease;
			// }
			const resourceIncreaseConfluence = this.handleTrustblockDestruction(trustblock, bondball, textParticleAmount);
			const isConfluence = trustblock.blockType === 'NORMAL';
			const targetElementId = isConfluence ? 'confluence-bar' : 'currency-empathy'; // Adjust for resource type
			game.physics.particleSystem.emit(trustblock.position.x, trustblock.position.y, 4, CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].color, BlockBreakParticle);
			
			
			
			// setTimeout(() => {
				// game.ui.bulgeElement(targetElementId);
			// }, 300);
		} else {
			// The block still has health, so we damage it
			trustblock.health -= bondball.ballDamage;
			//sounds[CONFIG.SOUND_TRUSTBLOCK_DAMAGE].play();
			const newopacity = Math.max(0.1,(((Math.floor((trustblock.health / (CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].maxHealth + Math.floor(CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].maxHealthGainPerDifficultyLevel * game.state.encounterNumber))) * 10) / 10) + 0.3).toFixed(1)));
			//trustblock.render.opacity = newopacity;
			const maxHealth = CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].maxHealth + 
                  Math.floor(CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].maxHealthGainPerDifficultyLevel * game.state.encounterNumber);
			const healthPercentage = (trustblock.health / maxHealth) * 100;
			const damageLevel = Math.floor((100 - healthPercentage) / 25); // 1 to 4, higher is more damaged
			const prevDamageLevel = trustblock.damageLevel;
			trustblock.damageLevel = damageLevel;
			if (damageLevel !== prevDamageLevel && damageLevel < 5) {
				updateRotatedSprite(trustblock);
			}
			
			game.physics.particleSystem.emit(collisionCenterX, trustblock.position.y, 1, 'white', DamageTextParticle, bondball.ballDamage);
			game.physics.particleSystem.emit(collisionCenterX, collisionCenterY, 2, bondball.ch_color, SparkParticle);
		}
	}
    handleTrustblockDestruction(trustblock, bondball, textParticleAmount) {
		const charavatar = game.state.charavatars.find(charavatar => charavatar.ch_id === bondball.ch_id);
		
		
		// Apply bounce variation
        //const variation = CONFIG.TRUSTBLOCK_TYPES[trustblock.blockType].bounceVariation;
        //const angle = (Math.random() * variation * 2 - variation) * Math.PI / 180;
		const angle = (Math.random() * 0.6 * 2 - 0.6) * Math.PI / 180;
        Matter.Body.setAngle(bondball, angle);
		
        switch (trustblock.blockType) {
            case 'NORMAL':
				//sounds[CONFIG.TRUSTBLOCK_TYPES.NORMAL.soundWhenDestroyed].play();
				
				// Spawning RainbowGem
				const gem = game.rainbowGem.createRainbowGem(trustblock.position.x + (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y + (CONFIG.TRUSTBLOCK_HEIGHT / 2));
				//const gem = new RainbowGem(trustblock.position.x, trustblock.position.y, rainbowGemSpritesheet);
				//this.bodies.push(gem);
				
				applyColorFieldForceAt(trustblock.position.x, CONFIG.CANVAS_HEIGHT - trustblock.position.y);
				
				/*
                
				charavatar.ch_score += CONFIG.TRUSTBLOCK_TYPES.NORMAL.confluenceIncrease;
				game.physics.particleSystem.emitMagnetic(bondball.position.x, bondball.position.y, 2, charavatar.ch_color, -10, (Math.floor(Math.random() * 15) + Math.min(charavatar.currentRank * 40, 500)) );
				game.physics.particleSystem.emitAdvanced(
					bondball.position.x, 
					bondball.position.y + 30, 
					1, 
					ScoreGainParticle, 
					CONFIG.TRUSTBLOCK_TYPES.NORMAL.confluenceIncrease, 
					{
						size: 1.2,
						speedY: -1.5,
						scaleSpeed: 1.05,
						rotationSpeed: 0,
						color: charavatar.ch_nameFrameBgColor,
						textColor: charavatar.ch_color,
						font: '40 16px Mt Qurista Groove',
						shadowColor: 'rgba(0, 0, 0, 0.8)',
						shadowBlur: 20,
						strokeColor: charavatar.ch_color
					  }
				); */
				//game.physics.particleSystem.emit(trustblock.position.x, trustblock.position.y, 10, 'white', EpicScoreParticle, 10);
                break;
            case 'INCOME':
				//sounds[CONFIG.TRUSTBLOCK_TYPES.INCOME.soundWhenDestroyed].play();
                
				const gem1 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				const gem2 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				
				applyColorFieldForceAt(trustblock.position.x, CONFIG.CANVAS_HEIGHT - trustblock.position.y);
				
				//const incomeAmount = textParticleAmount;
                //this.state.currencies.empathy += incomeAmount;
				
				//charavatar.ch_score += incomeAmount;
				
				//game.physics.particleSystem.emitMagnetic(bondball.position.x, bondball.position.y, 5, charavatar.ch_color, -10, (Math.floor(Math.random() * 15) + Math.min(charavatar.currentRank * 40, 500)));
				/*
				game.physics.particleSystem.emitAdvanced(
					bondball.position.x, 
					bondball.position.y + 30, 
					1, 
					ScoreGainParticle, 
					incomeAmount, 
					{
						size: 7,
						speedY: -2.5,
						scaleSpeed: 1.05,
						rotationSpeed: 0,
						color: charavatar.ch_nameFrameBgColor,
						textColor: charavatar.ch_color,
						font: '40 22px Mt Qurista Groove',
						shadowColor: 'rgba(0, 0, 0, 0.8)',
						shadowBlur: 20,
						strokeColor: charavatar.ch_color
					  } 
				); */
				
                break;
            case 'TREASURE':
				//sounds[CONFIG.TRUSTBLOCK_TYPES.TREASURE.soundWhenDestroyed].play();
                
				const gem3 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				const gem4 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				const gem5 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				const gem6 = game.rainbowGem.createRainbowGem(trustblock.position.x - (CONFIG.TRUSTBLOCK_WIDTH / 2), trustblock.position.y - 50);
				
				
				applyColorFieldForceAt(trustblock.position.x, CONFIG.CANVAS_HEIGHT - trustblock.position.y);
				
				// const treasureAmount = textParticleAmount;
                // this.state.currencies.understanding += treasureAmount;
				
				// charavatar.ch_score += treasureAmount;
				/*
				game.physics.particleSystem.emitMagnetic(bondball.position.x, bondball.position.y, 10, charavatar.ch_color, -10, (Math.floor(Math.random() * 15) + Math.min(charavatar.currentRank * 40, 500)) );
				
				game.physics.particleSystem.emitAdvanced(
					bondball.position.x, 
					bondball.position.y + 30, 
					1, 
					ScoreGainParticle, 
					treasureAmount, 
					{
						size: 10,
						speedY: -3,
						scaleSpeed: 1.05,
						rotationSpeed: 0,
						color: charavatar.ch_color,
						textColor: charavatar.ch_color,
						font: '40 30px Mt Qurista Groove',
						shadowColor: 'rgba(0, 0, 0, 0.8)',
						shadowBlur: 20,
						strokeColor: charavatar.ch_nameFrameBgColor
					  }
				); 
				*/
                break;
        }


    }
}