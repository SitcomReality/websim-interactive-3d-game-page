class Scheduler {
	constructor(state) {
		this.state = state;
	}
	runSchedule(scheduleCounter) {
		  switch (scheduleCounter) {
			case 7:
			  //game.rainbowGem.updateGem();
			  //console.log("Schedule: 7");
			  break;
			case 50:
			//console.log("Schedule: 13");
			  //game.physics.cacheBondballLocations();
			  break;
			// Add more cases as needed...
			default:
			  // Optional: Handle cases where no specific action is required
			  break; 
		  }
	}
}