export class BondballRenderer {
    constructor(bondball) {
        this.bondball = bondball;
        // Add any rendering-specific properties here
        // e.g., colors, sprite sheets, animation timers
    }

    update(deltaTime) {
        // Update animations or visual effects
    }

    draw(ctx) {
        const { position, radius, state } = this.bondball;
        let color = 'grey';

        switch (state) {
            case 'IDLE':
                color = 'lightblue';
                break;
            case 'CHARGING':
                color = 'yellow';
                break;
            case 'LAUNCHED':
                color = 'orange';
                break;
            case 'BONDING':
                color = 'fuchsia';
                break;
        }

        ctx.beginPath();
        ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Could draw more complex visuals based on state
    }
}

