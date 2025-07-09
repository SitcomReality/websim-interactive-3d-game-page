class Barrier {
    constructor(x, y, width, height, isVertical) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isVertical = isVertical;
		this.render = { fillColor: getRandomCoolDarkColor(0.4) };
    }
}