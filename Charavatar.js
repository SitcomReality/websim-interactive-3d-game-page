class Charavatar {
	constructor(state) {
		this.state = state;
		this.ch_name = '';
		this.ch_color = '';
		this.score = 0;
		this.money = 0;
		this.ballScale = 1;
		this.ballDamage = CONFIG.BONDBALL_DAMAGE;
		this.ballMass = 1;
		this.charavatarIdCount = 0;
	}
	createNew(ch_name, ch_color) {
		
		if (!ch_name) {
			ch_name = getRandomName();
		}
		if (!ch_color) {
			ch_color = getRandomColor();
		}
		
		const ch_longName = ch_name;
		if (ch_name.length > 12) {
			ch_name = ch_name.substring(0, 10) + "...";
		}

		
		let nameFrameBgColor = 'rgba(255, 255, 255, 0.7)';
		if (shouldThisTextHaveADarkBackground(ch_color)) {
			nameFrameBgColor = 'rgba(0, 0, 0, 0.7)';
		}
		const armColor = getSlightlyDarkerColor(ch_color);
		this.state.charavatars.push({ch_id: this.charavatarIdCount, ch_name: ch_name, ch_color: ch_color, ch_score: this.score, ch_money: this.money, ch_nameFrameBgColor: nameFrameBgColor, ballScale: this.ballScale, ballDamage: this.ballDamage, armColor: armColor, ballMass: this.ballMass, ch_longName: ch_longName});
		this.charavatarIdCount++;
	}
	addRandom() {
		this.createNew(getRandomName(), getRandomLuminantHueHex(0.2));
	}
	addScore(scorechange) {
		this.score += scorechange;
	}
	load(arrayOfCharavatars) {
		this.state.charavatars = this.state.charavatars.concat(arrayOfCharavatars);
		this.charavatarIdCount = arrayOfCharavatars.length + 1;
	}
	loadAndEraseEverything(arrayOfCharavatars) {
		
		this.state.charavatars = arrayOfCharavatars;
		this.charavatarIdCount = arrayOfCharavatars.length + 1;
		console.log(this.charavatarIdCount);
		console.log(this.state.charavatars);
	}
}