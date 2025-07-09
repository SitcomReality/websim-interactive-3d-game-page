class BackgroundCanvas {
    constructor(state) {
        this.state = state;
        this.canvas = document.getElementById('background-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CONFIG.CANVAS_WIDTH;
        this.canvas.height = CONFIG.CANVAS_HEIGHT;
        this.time = 0;
        this.ripples = [];
        this.simplex1 = new SimplexNoise();
		this.simplex2 = new SimplexNoise();
        this.heightMap = [];
        this.initializeHeightMap();
    }

    initializeHeightMap() {
        for (let x = 0; x < this.canvas.width; x++) {
            this.heightMap[x] = [];
            for (let y = 0; y < this.canvas.height; y++) {
                this.heightMap[x][y] = 0;
            }
        }
    }

    splash(x, y, magnitude) {
        this.ripples.push({ x, y, magnitude, time: 0 });
    }

    update() {
        this.time += 0.02;
        this.updateRipples();
        if (this.time % 0.1 < 0.02) {
            this.render();
        }
    }

    updateRipples() {
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            const ripple = this.ripples[i];
            const { x, y, magnitude, time } = ripple;

            // Update the height map based on the ripple
            for (let dx = -10; dx <= 10; dx++) {
                for (let dy = -10; dy <= 10; dy++) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const wave = Math.sin(distance - time * 5) * magnitude;
                    const nx = x + dx;
                    const ny = y + dy;
                    if (nx >= 0 && nx < this.canvas.width && ny >= 0 && ny < this.canvas.height) {
                        this.heightMap[nx][ny] += wave;
                    }
                }
            }

            ripple.time++;

            // Remove the ripple if it has dissipated
            if (ripple.time > 20) {
                this.ripples.splice(i, 1);
            }
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackground();
    }

    drawBackground() {
        for (let x = 0; x < this.canvas.width; x += 10) {
            for (let y = 0; y < this.canvas.height; y += 10) {
                let noise1 = this.simplex1.noise2D(x * 0.01, y * 0.01 + (-this.time / 4)) * 0.2 + 0.1;
                let noise2 = this.simplex2.noise2D(x * 0.01, y * 0.01 + (this.time / 4)) * 0.2 + 0.1;
                let displacement = this.heightMap[x][y] * 0.1;
                let brightness = Math.floor(40 + 20 * (noise1 + noise2 + displacement) / 2);
				let hue = Math.floor(240 + 20 * noise1);
				let saturation = Math.floor(50 + 70 * noise2);
				let alpha = Math.floor(40 + 50 * noise1);
				/*
				// Apply a brighter streak effect using conditional logic
				if (noise1 > 0.2 && noise2 > 0.2) { // Adjust thresholds for streak frequency
				  brightness += Math.floor(Math.random() * 20) - 10; // Brighten the streak
				  saturation += Math.floor(Math.random() * 20) + 20; // Increase saturation for the streak
				}
				*/
				this.ctx.fillStyle = `hsla(${hue}, ${saturation}%, ${brightness}%, ${alpha}%)`;
                this.ctx.fillRect(x, y, 10, 10);
            }
        }
    }
    randomSplash() {
        this.splash(Math.floor(Math.random() * CONFIG.CANVAS_WIDTH), Math.floor(Math.random() * CONFIG.CANVAS_HEIGHT), 1);
    }
}