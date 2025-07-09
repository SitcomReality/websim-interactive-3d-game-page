class SpatialGridGems {
    constructor(cellSize = 50) {
        this.cellSize = cellSize;
        this.grid = new Map();
    }

    _hash(x, y) {
        const cellX = Math.floor(x / this.cellSize);
        const cellY = Math.floor(y / this.cellSize);
        return `${cellX},${cellY}`;
    }

    addToGrid(body) {
        const cellKey = this._hash(body.position.x, body.position.y);
        if (!this.grid.has(cellKey)) {
            this.grid.set(cellKey, []);
        }
        this.grid.get(cellKey).push(body);
    }
    
    clear() {
        this.grid.clear();
    }

    queryNearby(x, y, radius) {
        const nearbyBodies = [];
        const minX = Math.floor((x - radius) / this.cellSize);
        const maxX = Math.floor((x + radius) / this.cellSize);
        const minY = Math.floor((y - radius) / this.cellSize);
        const maxY = Math.floor((y + radius) / this.cellSize);

        for (let cellX = minX; cellX <= maxX; cellX++) {
            for (let cellY = minY; cellY <= maxY; cellY++) {
                const cellKey = `${cellX},${cellY}`;
                if (this.grid.has(cellKey)) {
                    nearbyBodies.push(...this.grid.get(cellKey));
                }
            }
        }

        return nearbyBodies;
    }
}