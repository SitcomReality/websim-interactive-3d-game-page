class UIManager {
    constructor(state) {
        this.state = state;
    }

    render() {
        this.renderHarmonyBar();
        this.renderConfluenceBar();
        this.renderEncounterInfo();
        this.renderSelfConfidence();
        this.renderWeatherInfo();
        this.renderInventory();
        this.renderUpgrades();
        this.renderCurrencies();
        this.renderBondballCounter();
    }

    renderHarmonyBar() {
        const harmonyFill = document.getElementById('harmony-fill');
        harmonyFill.style.width = `${this.state.harmony}%`;
    }

    renderConfluenceBar() {
        const confluenceFill = document.getElementById('confluence-fill');
        confluenceFill.style.width = `${this.state.confluenceLevel}%`;
    }

    renderEncounterInfo() {
        document.getElementById('encounter-number').textContent = this.state.encounterNumber;
    }

    renderSelfConfidence() {
        document.getElementById('confidence-level').textContent = this.state.selfConfidence;
    }

    renderWeatherInfo() {
        document.getElementById('current-weather').textContent = this.state.weatherConditions.type;
    }

    renderInventory() {
        document.getElementById('armor-slot').textContent = this.state.inventory.armor || 'Empty';
        document.getElementById('weapon-slot').textContent = this.state.inventory.weapon || 'Empty';
    }

    renderUpgrades() {
        document.getElementById('upgrade-list').textContent = this.state.upgrades.join(', ') || 'None';
    }

    renderCurrencies() {
        document.getElementById('empathy-amount').textContent = this.state.currencies.empathy;
        document.getElementById('understanding-amount').textContent = this.state.currencies.understanding;
    }

    renderBondballCounter() {
        const counter = document.getElementById('bondball-counter');
        counter.innerHTML = '';
        for (let i = 0; i < this.state.bondballs.length; i++) {
            const pip = document.createElement('div');
			const pipcolor = this.state.bondballs[i].ch_color;
            pip.className = 'bondball-pip';
			pip.style.backgroundColor = pipcolor;
			pip.style.boxShadow = '0 0 5px '+pipcolor;
            counter.appendChild(pip);
        }
    }

    showGameOverScreen() {
        const gameOverScreen = document.getElementById('game-over-screen');
        const statsDiv = document.getElementById('game-over-stats');
        statsDiv.innerHTML = `
            <p>Encounters completed: ${this.state.encounterNumber - 1}</p>
            <p>Self-Confidence: ${this.state.selfConfidence}</p>
            <p>Empathy: ${this.state.currencies.empathy}</p>
            <p>Understanding: ${this.state.currencies.understanding}</p>
            <p>Upgrades: ${this.state.upgrades.join(', ') || 'None'}</p>
        `;
        gameOverScreen.style.display = 'flex';
    }

    hideGameOverScreen() {
        document.getElementById('game-over-screen').style.display = 'none';
    }

    showVictoryScreen() {
        const victoryScreen = document.getElementById('victory-screen');
        const statsDiv = document.getElementById('victory-stats');
        statsDiv.innerHTML = `
            <p>Empathy gained: ${this.state.currencies.empathy}</p>
            <p>Understanding gained: ${this.state.currencies.understanding}</p>
        `;
        this.renderUpgradeOptions();
        victoryScreen.style.display = 'flex';
    }

    hideVictoryScreen() {
        document.getElementById('victory-screen').style.display = 'none';
    }

    renderUpgradeOptions() {
        const upgradeOptions = document.getElementById('upgrade-options');
        upgradeOptions.innerHTML = '';
		const upgradeOptionsInner = document.createElement('div');
		upgradeOptionsInner.id = "upgrade-options-inner";
		
		for (let i = 0; i < game.state.charavatars.length; i++) {
			const upgradeElement = document.createElement('div');
			upgradeElement.className = "player-upgrade-option-container";
			upgradeElement.innerHTML = '<div class="puo-name">'+game.state.charavatars[i].ch_name+'</div><div class="puo-upgrades"><select name="puo-upgrades-select" id="puo-upgrades-select"><option value="random">Random</option><option value="damage">Damage</option><option value="scale">Scale</option><option value="damage">Mass</option></select></div>';
			upgradeOptionsInner.appendChild(upgradeElement);
		}
		
		upgradeOptions.appendChild(upgradeOptionsInner);
		
		const continueButton = document.createElement('button');
		continueButton.id = "continue-after-victory-button";
		continueButton.className = "cpanel-button button";
		continueButton.innerText = "Continue";
		continueButton.addEventListener('click', () => this.hackyCloseVictoryScreen());
		upgradeOptions.appendChild(continueButton);
		/*
        const upgrades = game.upgradeManager.getRandomUpgrades(3);
        upgrades.forEach((upgrade, index) => {
            const upgradeElement = document.createElement('div');
            upgradeElement.className = `upgrade-option ${upgrade.category}`;
            upgradeElement.innerHTML = `<h3>${upgrade.name}</h3><p>${upgrade.description}</p>`;
            upgradeElement.addEventListener('click', () => this.selectUpgrade(index));
            upgradeOptions.appendChild(upgradeElement);
        });
		*/
    }
	
	hackyCloseVictoryScreen() {
    const upgradeOptionsInner = document.getElementById('upgrade-options-inner');
    const upgradeElements = upgradeOptionsInner.getElementsByClassName('player-upgrade-option-container');

    for (let i = 0; i < upgradeElements.length; i++) {
        const upgradeElement = upgradeElements[i];
        const character = game.state.charavatars[i];
        const selectElement = upgradeElement.querySelector('select');
        const selectedUpgrade = selectElement.value;

        switch (selectedUpgrade) {
            case 'damage':
                giveCharIncreasedDamage(character, character.ch_id);
                break;
            case 'scale':
                giveCharIncreasedScale(character, character.ch_id);
                break;
            case 'mass':
                giveCharIncreasedMass(character, character.ch_id);
                break;
            case 'random':
            default:
                // Apply a random upgrade if 'Random' is selected or no valid option is chosen
                if (Math.random() > 0.66) {
                    giveCharIncreasedDamage(character, character.ch_id);
                } else if (Math.random() > 0.50) {
                    giveCharIncreasedScale(character, character.ch_id);
                } else {
                    giveCharIncreasedMass(character, character.ch_id);
                }
                break;
        }
    }

    game.continueAfterVictory();
}
	
    selectUpgrade(index) {
        game.upgradeManager.applyUpgrade(index);
        game.continueAfterVictory();
    }
	
	bulgeElement(elementId) {
		const element = document.getElementById(elementId);
		element.classList.add('bulge');
		setTimeout(() => {
			element.classList.remove('bulge');
		}, 100); // Matches animation duration
	}
}