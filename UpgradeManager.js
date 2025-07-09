// UpgradeManager.js
class UpgradeManager {
    constructor() {
        this.upgrades = [];
    }

    applyUpgrade(upgradeName, gameState) {
        const upgrade = this.upgrades.find(upg => upg.name === upgradeName);
        if (upgrade) {
            upgrade.applyEffect(gameState);
        } else {
            console.error("Upgrade not found");
        }
    }

    generateUpgrade(gameState) {
        // Define all possible changes/effects
        const effects = [
            (gs, percentage) => ({
                change: () => gs.wrapChance += percentage,
                description: `${percentage >= 0 ? '+' : ''}${percentage}% chance for a Bondball to wrap around to the top of the screen.`,
                name: percentage >= 0 ? `Wrapping` : `Falling`
            }),
            (gs, percentage) => ({
                change: () => gs.extraBondballDropChance += percentage,
                description: `${percentage >= 0 ? '+' : ''}${percentage}% chance for an extra Bondball to drop per launch.`,
                name: percentage >= 0 ? `Extra` : `Fewer`
            }),
            (gs, percentage) => ({
                change: () => gs.ballDamage *= (1 + percentage / 100),
                description: `${percentage >= 0 ? '+' : ''}${percentage}% Bondball damage.`,
                name: percentage >= 0 ? `Strong` : `Weak`
            }),
            (gs, percentage) => ({
                change: () => gs.ballWeight *= (1 + percentage / 100),
                description: `${percentage >= 0 ? '+' : ''}${percentage}% Bondball weight.`,
                name: percentage >= 0 ? `Heavy` : `Light`
            }),
            (gs, percentage) => ({
                change: () => gs.ballSize *= (1 + percentage / 100),
                description: `${percentage >= 0 ? '+' : ''}${percentage}% Bondball size.`,
                name: percentage >= 0 ? `Big` : `Small`
            }),
            (gs, percentage) => ({
                change: () => gs.ballChanceToSplitInHalf *= (1 + percentage / 100),
                description: `${percentage >= 0 ? '+' : ''}${percentage}% Bondball chance to split in half.`,
                name: percentage >= 0 ? `Splitting` : `Solid`
            }),
        ];

        // Select random positive and negative effect
        const positiveEffectIndex = Math.floor(Math.random() * effects.length);
        let negativeEffectIndex;
        do {
            negativeEffectIndex = Math.floor(Math.random() * effects.length);
        } while (positiveEffectIndex === negativeEffectIndex);

        const positivePercentage = Math.floor(Math.random() * 21) + 10; // 10% to 30%
        const negativePercentage = -Math.floor(Math.random() * 16) - 5; // -5% to -20%

        const positiveEffect = effects[positiveEffectIndex](gameState, positivePercentage);
        const negativeEffect = effects[negativeEffectIndex](gameState, negativePercentage);

        return new Upgrade(
            `${positiveEffect.name} ${negativeEffect.name} Balls!`,
            `<div class="ug-good">${positiveEffect.description}</div><div class="ug-bad">${negativeEffect.description}</div>`,
            (gs) => {
                positiveEffect.change(gs);
                negativeEffect.change(gs);
            }
        );
    }

    getRandomUpgrades(numberToGet, gameState) {
        const upgrades = [];
        for (let i = 0; i < numberToGet; i++) {
            const upgrade = this.generateUpgrade(gameState);
            upgrades.push(upgrade);
        }
        return upgrades;
    }
}

class Upgrade {
    constructor(name, description, applyEffect) {
        this.name = name;
        this.description = description;
        this.applyEffect = applyEffect;
    }
}
