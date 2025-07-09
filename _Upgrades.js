function changeBottomEdgeBounceChance(gameState, percentage) {
    gameState.bottomEdgeBounceChance += percentage;
	return "<span class='upgrade-change-text upgrade-change-" + (percentage >= 0 ? "positive'>+" : "negative'>-") + Math.abs(percentage) + "% chance for Bondballs to bounce off the bottom of the screen.</span>";
}

function changeBottomEdgeWrapChance(gameState, percentage) {
    gameState.bottomEdgeWrapChance += percentage;
	return "<span class='upgrade-change-text upgrade-change-" + (percentage >= 0 ? "positive'>+" : "negative'>-") + Math.abs(percentage) + "% chance for Bondballs to wrap around the screen.</span>";
}

function changeExtraBondballDropChance(gameState, percentage) {
    gameState.extraBondballDropChance += percentage;
	return "<span class='upgrade-change-text upgrade-change-" + (percentage >= 0 ? "positive'>+" : "negative'>-") +percentage) + "% chance for an extra Bondball to drop per launch.</span>";
}

function changeBondballDamage(gameState, percentage) {
    const originalDamage = gameState.bondballDamage;
    gameState.bondballDamage *= (1 + percentage / 100);
    const actualPercentageChange = ((gameState.bondballDamage - originalDamage) / originalDamage) * 100;
    const isIncrease = actualPercentageChange >= 0;
    return "<span class='upgrade-change-text upgrade-change-" + 
           (isIncrease ? "positive'>" : "negative'>") + 
           (isIncrease ? "+" : "-") + 
           Math.abs(actualPercentageChange.toFixed(2)) + 
           "% Bondball damage.</span>";
}


function changeWeight(gameState, factor) {
    gameState.ballWeight *= factor;
	return "<span class='upgrade-change-text'>Bondball weight change by a factor of " + factor + ".</span>";
}

const randomTradeOffUpgrade = new Upgrade(

);

const bottomEdgeBounceUpgrade = new Upgrade(
    "+% Bounce Chance",
    "Increases the chance for a ball to bounce on the bottom of the screen by a certain percentage.",
    gameState => addBounceChance(gameState, 10),
    gameState => removeBounceChance(gameState, 10)
);

const bottomEdgeWrapUpgrade = new Upgrade(
    "+% Wrap Chance",
    "Increases the chance for a ball to wrap around to the top when falling off the bottom.",
    gameState => addBottomEdgeWrapChance(gameState, 15),
    gameState => addBottomEdgeWrapChance(gameState, -15)
);

const tradeOffUpgrade = new Upgrade(
    "+% Wrap Chance / -% Damage",
    "Increases the wrap chance by a certain percentage but reduces damage by a percentage of that.",
    gameState => {
        addWrapChance(gameState, 10);
        reduceDamage(gameState, 5); // Example trade-off
    },
    gameState => {
        removeWrapChance(gameState, 10);
        // Revert damage reduction appropriately
    }
);

// Initialize UpgradeManager and add upgrades
const upgradeManager = new UpgradeManager();
upgradeManager.addUpgrade(bounceUpgrade);
upgradeManager.addUpgrade(wrapUpgrade);
upgradeManager.addUpgrade(tradeOffUpgrade);