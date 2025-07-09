class Dropper {
    constructor(state, physics) {
        this.state = state;
        this.physics = physics;
        this.x = CONFIG.CANVAS_WIDTH / 2;
        this.y = -20;
        this.width = CONFIG.DROPPER_WIDTH;
        this.height = CONFIG.DROPPER_HEIGHT;
        this.direction = Math.random() < 0.5 ? 1 : -1;
        this.minX = CONFIG.CANVAS_WIDTH / 8;
        this.maxX = CONFIG.CANVAS_WIDTH - CONFIG.CANVAS_WIDTH / 8;
    }

    update() {
        this.x += CONFIG.DROPPER_SPEED * this.direction;
        if (this.x <= this.minX || this.x >= this.maxX) {
            this.direction *= -1;
        }
    }

    render() {
		/*
        const ctx = this.physics.ctx;
        ctx.fillStyle = '#00ffcc';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.closePath();
        ctx.fill();

        // Add glow effect
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; */
    }

    reset() {
        this.x = window.innerWidth / 2;
        this.direction = Math.random() < 0.5 ? 1 : -1;
    }
}