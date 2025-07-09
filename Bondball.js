import { BondballState } from 'local/bondball/BondballState.js';
import { BondballRenderer } from 'local/bondball/BondballRenderer.js';

export class Bondball {
    constructor(x, y, radius = 10) {
        this.position = { x, y };
        this.velocity = { x: 0, y: 0 };
        this.radius = radius;
        this.state = BondballState.IDLE;

        this.renderer = new BondballRenderer(this);
    }

    setState(newState) {
        if (Object.values(BondballState).includes(newState)) {
            this.state = newState;
        } else {
            console.error(`Invalid state: ${newState}`);
        }
    }

    update(deltaTime) {
        // Core logic will be added here.
        // For now, it just moves based on velocity.
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;

        // The renderer might have its own updates (e.g., for animations)
        this.renderer.update(deltaTime);
    }

    draw(ctx) {
        this.renderer.draw(ctx);
    }

    // Example methods to be called from other systems
    charge() {
        this.setState(BondballState.CHARGING);
    }

    launch(vx, vy) {
        this.velocity = { x: vx, y: vy };
        this.setState(BondballState.LAUNCHED);
    }
}

