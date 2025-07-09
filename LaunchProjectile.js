function LaunchProjectile(something) {
	//const rect = e.target.getBoundingClientRect();
	// we may add a new button to launch a new type of projectile or an upgrade to add another dropper or something. I don't know if e is the best argument to use for that, though.
	const x = Math.floor(10 + Math.random() * CONFIG.CANVAS_WIDTH) - 10;
	const y = -20;
	something.physics.bondball.createBondball(x, y);
}