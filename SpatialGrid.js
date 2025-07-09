class SpatialGrid {
    constructor(cellSize) {
        this.cellSize = cellSize;
        this.cells = {};
    }

    _hash(x, y) {
        const cellX = Math.floor(x / this.cellSize);
        const cellY = Math.floor(y / this.cellSize);
        return `${cellX},${cellY}`;
    }

    add(x, y, item) {
        const hash = this._hash(x, y);
        if (!this.cells[hash]) {
            this.cells[hash] = [];
        }
        this.cells[hash].push(item);
    }

    getNearby(x, y) {
        const hash = this._hash(x, y);
        const result = [];

        // Check this cell and neighboring cells
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const neighborHash = this._hash(x + i * this.cellSize, y + j * this.cellSize);
                if (this.cells[neighborHash]) {
                    result.push(...this.cells[neighborHash]);
                }
            }
        }

        return result;
    }
	
	clear() {
		this.cells = {};
	}
}