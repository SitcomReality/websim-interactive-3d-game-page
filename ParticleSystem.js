class ParticleSystem {
    constructor(app) {
		this.app = app;
        this.particles = [];
        this.particlePool = [];
        this.damageTextParticlePool = [];
        this.stage = this.app.stage;
        this.app.renderer.seed = 1; // For consistent rendering
		
        this.particles = [];
        this.particlePool = [];
        this.blockBreakParticlePool = [];
        this.damageTextParticlePool = [];
		this.scoreGainParticlePool = [];
		this.epicScoreParticlePool = [];
		this.sparkParticlePool = [];
        this.puffParticlePool = [];
		this.magneticParticlePool = [];
		this.prismaticSplinterParticlePool = [];
		

    }
	emit(x, y, amount, color, particleType = Particle, text) {
		let pool = this.getPoolForType(particleType);
		for (let i = 0; i < amount; i++) {
			let particle;
			if (pool.length > 0) {
				particle = pool.pop();
				particle.reset(x, y, color, text);
			} else {
				particle = new particleType(x, y, color, text);
			}
			this.particles.push(particle);
			particle.addToStage(this.stage);
		}
	}
	emitAdvanced(x, y, amount, particleType = Particle, text, options) {
		let pool = this.getPoolForType(particleType);
		for (let i = 0; i < amount; i++) {
			let particle;
			if (pool.length > 0) {
				particle = pool.pop();
				particle.reset(x, y, text, options);
			} else {
				particle = new particleType(x, y, text, options);
			}
			this.particles.push(particle);
			particle.addToStage(this.stage);
		}
	}
	emitMagnetic(x, y, amount, color, baseTargetX, baseTargetY) {
		let pool = this.getPoolForType(MagneticParticle);
		const particleType = MagneticParticle;
		for (let i = 0; i < amount; i++) {
			let particle;
			let targetX = baseTargetX;
			let targetY = baseTargetY + (baseTargetY * 0.1) + 50 + (Math.random() * 15 - 30); // Add random offset
			if (pool.length > 0) {
				particle = pool.pop();
				particle.reset(x, y, color, targetX, targetY);
			} else {
				particle = new particleType(x, y, color, targetX, targetY);
				
			}
			this.particles.push(particle);
			particle.addToStage(this.stage);
		}
	}
	getPoolForType(particleType) {
		if (particleType === BlockBreakParticle) return this.blockBreakParticlePool;
		if (particleType === DamageTextParticle) return this.damageTextParticlePool;
		if (particleType === PuffParticle) return this.puffParticlePool;
		if (particleType === SparkParticle) return this.sparkParticlePool;
		if (particleType === EpicScoreParticle) return this.epicScoreParticlePool;
		if (particleType === ScoreGainParticle) return this.scoreGainParticlePool;
		if (particleType === MagneticParticle) return this.magneticParticlePool;
		if (particleType === PrismaticSplinterParticle) return this.prismaticSplinterParticlePool;
		return this.particlePool; // Default pool
	}

    update() {
        this.particles.forEach(particle => particle.update());
        this.particles = this.particles.filter(particle => {
            if (particle.alpha <= 0) {
                this.particlePool.push(particle);
				particle.removeFromStage(this.stage);
                return false;
            }
            return true;
        });
    }
    render() {
        this.particles.forEach(particle => particle.draw(this.app));
    }
    reset() {
        this.particles.forEach(particle => particle.removeFromStage(this.stage));
        this.particles = [];
    }
}
