class WeatherSystem {
    constructor(state, proceduralGenerator) {
        this.state = state;
        this.proceduralGenerator = proceduralGenerator;
    }

    update() {
        if (Math.random() < CONFIG.WEATHER_CHANGE_PROBABILITY) {
            this.changeWeather();
        }
""
    }

    changeWeather() {
        this.state.weatherConditions = this.proceduralGenerator.generateWeather();
    }
}