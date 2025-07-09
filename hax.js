function changeScore(chavid, scorechange) {
	console.log(chavid);
	console.log(scorechange);
	console.log(game.state.charavatars);
	const chav = game.state.charavatars.find(charavatar => charavatar.ch_id == chavid);
	
	console.log(chav);
	if (chav) {
		chav.ch_score += Number(scorechange);
		console.log(chavid + ' score changed by ' + scorechange);
	}
}

// hack to make randomly generated characters 'level up'
function giveAllCharsRandomUpgrades() {
	for (let i = 0; i < game.state.charavatars.length; i++) {
		let myid = game.state.charavatars[i].ch_id;
		if (Math.random() > 0.66) {
			giveCharIncreasedDamage(game.state.charavatars[i], myid);
		}
		else if (Math.random() > 0.50) {
			giveCharIncreasedScale(game.state.charavatars[i], myid);
		}
		else {
			giveCharIncreasedMass(game.state.charavatars[i], myid);
		}
	}
}
function giveCharIncreasedMass(charavatar, myid) {
	const mynewmass = Math.floor(Math.random() * 2 + 1) / 10;
	charavatar.ballMass += mynewmass;
	console.log(myid + " gained " + mynewmass + " mass");
}
function giveCharIncreasedDamage(charavatar, myid) {
	const mynewdmg = Math.floor(Math.random() * 1.3 + 1);
	charavatar.ballDamage += mynewdmg;
	console.log(myid + " gained " + mynewdmg + " damage");
}
function giveCharIncreasedScale(charavatar, myid) {
	const mynewscale = Math.floor(Math.random() * 2 + 1) / 10;
	charavatar.ballScale += mynewscale;
	console.log(myid + " gained " + mynewscale + " scale");
}