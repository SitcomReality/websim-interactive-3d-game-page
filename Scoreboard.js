class Scoreboard {
        constructor(state) {
                this.state = state;
                this.ranks = [];
                this.previousRanks = [];
                this.animationQueue = [];
                this.animationDuration = 400;
                this.topPadding = 40;
                this.entryHeight = 50;
                this.canvasWidth = 500;
                this.canvasHeight = CONFIG.CANVAS_HEIGHT;
                this.isAnimating = false;
                this.canvas = document.getElementById('scoreboard-canvas');
                this.ctx = this.canvas.getContext('2d');
                this.canvas.width = this.canvasWidth;
                this.canvas.height = this.canvasHeight;
                this.scoreCache = {};
                this.previousScores = {};
                this.scoreHighlights = {};
                this.scoreIncreased = {};
                this.highlightAnimationId = null;
                this.lastRenderTime = 0;
        }

        updateScoreCache() {
                this.scoreCache = this.state.charavatars.reduce((acc, charavatar) => {
                        acc[charavatar.ch_id] = charavatar.ch_score;
                        return acc;
                }, {});
        }

        getScore(ch_id) {
                return this.scoreCache[ch_id];
        }

        updateRanks() {
                this.previousRanks = [...this.ranks];
                this.ranks = [...this.state.charavatars].sort((a, b) => b.ch_score - a.ch_score);
                for (let i = 0; i < this.ranks.length; i++) {
                        const entry = this.ranks[i];
                        entry.currentRank = i;
                        entry.targetY = i * this.entryHeight + this.topPadding;
                        const prevScore = this.getScore(entry.ch_id);
                        const newScore = entry.ch_score;
                        if (prevScore !== undefined && newScore > prevScore) {
                                this.startScoreHighlight(entry.ch_id, entry.ch_score);
                                this.scoreIncreased[entry.ch_id] = performance.now();
                        }
                        this.previousScores[entry.ch_id] = newScore;
                }
                this.updateScoreCache();
        }

        calculateAnimations() {
                const animations = [];
                for (let i = 0; i < this.ranks.length; i++) {
                        const entry = this.ranks[i];
                        const prevEntry = this.previousRanks.find(c => c.ch_id === entry.ch_id);
                        entry.currentY = prevEntry ? prevEntry.currentY : entry.targetY;
                        if (entry.currentY !== entry.targetY) {
                                entry.startY = entry.currentY;
                                entry.animationStart = performance.now();
                                animations.push(entry);
                        }
                }
                return animations;
        }

        animateAllRanks() {
                const now = performance.now();
                for (let i = 0; i < this.animationQueue.length; i++) {
                        const entry = this.animationQueue[i];
                        const elapsed = now - entry.animationStart;
                        if (elapsed >= this.animationDuration) {
                                entry.currentY = entry.targetY;
                                this.animationQueue.splice(i, 1);
                                i--;
                        } else {
                                const progress = elapsed / this.animationDuration;
                                entry.currentY = entry.startY + (entry.targetY - entry.startY) * progress;
                        }
                }
                if (this.animationQueue.length === 0) {
                        this.isAnimating = false;
                }
                this.render();
                if (this.isAnimating) {
                        requestAnimationFrame(() => this.animateAllRanks());
                }
        }

        startScoreHighlight(chId, score) {
                const highlightDuration = 300; // 300ms highlight duration
                this.scoreHighlights[chId] = {
                        score,
                        timestamp: performance.now(),
                        duration: highlightDuration
                };
                if (!this.highlightAnimationId) {
                        this.animateScoreHighlights();
                }
        }

        animateScoreHighlights() {
                this.highlightAnimationId = requestAnimationFrame(() => {
                        const currentTime = performance.now();
                        Object.keys(this.scoreHighlights).forEach(chId => {
                                const highlight = this.scoreHighlights[chId];
                                const elapsed = currentTime - highlight.timestamp;
                                if (elapsed >= highlight.duration) {
                                        delete this.scoreHighlights[chId];
                                }
                        });
                        if (Object.keys(this.scoreHighlights).length > 0) {
                                this.animateScoreHighlights();
                        } else {
                                this.highlightAnimationId = null;
                        }
                        this.render();
                });
        }

        render() {
                this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
                for (let i = 0; i < this.ranks.length; i++) {
                        const entry = this.ranks[i];
                        this.renderEntry(entry, entry.currentY);
                }
        }

		renderEntry(entry, yPos) {
			const ctx = this.ctx;
			const frameWidth = this.canvasWidth; // Set frame to 100% of canvas width
			const frameHeight = 30 + 10 * 2; // Example height (50)
			const frameX = 0; // Start frame at the very left
			const frameY = yPos - frameHeight / 2;
			const cornerRadius = 10;
			const padding = 20;
			let ch_color = entry.ch_color;
			const highlight = this.scoreHighlights[entry.ch_id];
			let levelComplete;
			if (game.state.charavatars[entry.ch_id]) {
				levelComplete = game.state.charavatars[entry.ch_id].ch_levelComplete;
			}

			// If highlighted, render the highlight (assuming this adjusts the frame's appearance)
			if (highlight) {
				this.renderHighlight(entry, yPos, highlight, padding, ch_color);
			}
			
			if (levelComplete) {
				ch_color = '#888888';
			}
			else {
				ch_color = entry.ch_color;
			}
			
			// Set common font properties
			ctx.font = '30px Cream Wish';
			ctx.textBaseline = 'middle';

			// Start drawing the frame with rounded corners on the right
			ctx.fillStyle = entry.ch_nameFrameBgColor;
			ctx.beginPath();
			
			// Move to the top-left corner (flat edge)
			ctx.moveTo(frameX, frameY);

			// Draw the top edge to near the top-right corner
			ctx.lineTo(frameX + frameWidth - cornerRadius, frameY);
			
			// Draw the top-right rounded corner
			ctx.quadraticCurveTo(
				frameX + frameWidth, frameY,
				frameX + frameWidth, frameY + cornerRadius
			);

			// Draw the right edge to near the bottom-right corner
			ctx.lineTo(frameX + frameWidth, frameY + frameHeight - cornerRadius);
			
			// Draw the bottom-right rounded corner
			ctx.quadraticCurveTo(
				frameX + frameWidth, frameY + frameHeight,
				frameX + frameWidth - cornerRadius, frameY + frameHeight
			);

			// Draw the bottom edge back to the bottom-left corner
			ctx.lineTo(frameX, frameY + frameHeight);
			
			// Close the path by drawing the left edge back to the starting point
			ctx.lineTo(frameX, frameY);
			ctx.closePath();

			// Style the frame
			ctx.strokeStyle = ch_color;
			ctx.lineWidth = 2;
			ctx.stroke();
			ctx.fill();

			// Set fill style based on highlight state
			ctx.fillStyle = highlight ? '#ffffff' : ch_color;

			// Render the name on the right side of the frame
			ctx.textAlign = 'right'; // Align text to the right
			ctx.fillText(entry.ch_name, frameX + frameWidth - padding, yPos);

			// Render the score on the left side of the frame
			ctx.textAlign = 'left'; // Align text to the left
			ctx.fillText(this.getScore(entry.ch_id), frameX + padding, yPos);

			// If not highlighted, you might want to render additional score outside the frame
			// Remove or adjust this part based on your design preference
			if (!highlight) {
				// Optionally remove or comment out the external score rendering
				// ctx.textAlign = 'left';
				// ctx.fillText(this.getScore(entry.ch_id), padding, yPos);
			}
		}

        renderHighlight(entry, yPos, highlight, padding, ch_color) {
                const ctx = this.ctx;
                const progress = Math.min((performance.now() - highlight.timestamp) / highlight.duration, 1);
                const scale = 1 + (1 - progress);
                const glowAlpha = progress;
                ctx.font = '30px Cream Wish';
                const textWidth = ctx.measureText(this.getScore(entry.ch_id)).width;
                const centerX = padding + textWidth / 2;
                const centerY = yPos;
                const rgbcolor = hexToRgb(ch_color);
                ctx.save();
                ctx.translate(centerX, centerY);
                ctx.scale(scale, scale);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.font = `bold ${30 * scale}px Cream Wish`;
                ctx.fillStyle = `rgba(${rgbcolor}, ${glowAlpha})`;
                ctx.fillText(highlight.score, 0, 0);
                ctx.restore();

                if (progress >= 1) {
                        delete this.scoreHighlights[entry.ch_id];
                }
        }

        update() {
			// Check if any scores or ranks actually changed before recalculating everything
			const hasChanges = this.state.charavatars.some(char => this.previousScores[char.ch_id] !== char.ch_score);
			if (hasChanges) {
				this.updateRanks();
				this.animationQueue = this.calculateAnimations();

				if (this.animationQueue.length > 0) {
					this.isAnimating = true;
					requestAnimationFrame(() => this.animateAllRanks());
				} else {
					this.render();
				}
			}
		}

}