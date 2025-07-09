const soundConfigs = {
  bap: { url: '../bap.wav', volume: 0.3 },
  bep: { url: '../bep.wav', volume: 0.7 },
  chaling: { url: '../chaling.wav', volume: 0.8 },
  dk: { url: '../dk.wav', volume: 0.8 },
  jeng: { url: '../jeng.wav', volume: 0.4 },
  kbpch: { url: '../kbpch.wav', volume: 0.5 },
  mwing: { url: '../mwing.wav', volume: 0.9 },
  pew: { url: '../pew.wav', volume: 0.2 },
  vooleri: { url: '../vooleri.wav', volume: 0.1 },
}; // Sounds created at https://chr15m.itch.io/jsfxr

const sounds = Object.fromEntries(
  Object.entries(soundConfigs).map(([key, { url, volume }]) => [
    key,
    Object.assign(new Audio(url), { volume }),
  ])
);
function changeVolume(increaseIfPositive) {
	if (increaseIfPositive > 0) {
		for (const sound in sounds) {
			if (sounds.hasOwnProperty(sound)) {
				sounds[sound].volume += 0.1;
			}
		}
	}
	else {
		for (const sound in sounds) {
			if (sounds.hasOwnProperty(sound)) {
				sounds[sound].volume -= 0.1;
			}
		}
	}
}