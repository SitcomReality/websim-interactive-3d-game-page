const instrumentConfig = {
    melodyInstrument: 'piano',
    rhythmGuitarInstrument: 'distortedGuitar',
	kickInstrument: 'kick',
	snareInstrument: 'snare',
	hiHatInstrument: 'hiHat',
};

class MusicManager {
    constructor(state, bpm = 120) {
        this.state = state;
        this.bpm = bpm;
        Tone.Transport.bpm.value = bpm;
        this.currentComposition = null;
        this.instrumentManager = new MusicInstrumentManager();
        this.loops = [];
        this.hitWindow = 0.07;
        this.eventNotes = {};
        this.instruments = {};
        this.encounterActive = false;
		this.isInitialized = false;
    }
    async initialize() {
        await this.instrumentManager.initializeInstruments();
        console.log('All instruments have been initialized.');
		this.isInitialized = true;
    }
    async startEncounter(compositionParameters) {
		if (!this.isInitialized) {
            console.log('Waiting for instrument initialization...');
            await this.initialize();
        }
        this.currentComposition = new MusicComposition(compositionParameters);
        this.loadComposition(this.currentComposition);
        this.encounterActive = true;
    }
    loadComposition(composition) {
        const song = composition.generateSong();
        this.playSong(song);
    }
	
	async playSong(song) {
		// Convert song array to object if necessary
		const songObj = Array.isArray(song) ? Object.fromEntries(song) : song;

		// Stop and reset the transport
		Tone.Transport.stop();
		Tone.Transport.cancel();
		Tone.Transport.bpm.value = songObj.bpm || this.bpm;

		// Dispose existing loops and reset variables
		this.loops.forEach(loop => loop.dispose());
		this.loops = [];
		this.eventNotes = {};
		this.instruments = {};
		this.scheduledNotes = [];

		console.log("Playing song:", songObj);

		// Initialize all instruments and ensure buffers are loaded
		for (const [instrumentKey, instrumentData] of Object.entries(songObj.instruments)) {
			const instrument = this.instrumentManager.getInstrument(instrumentData.instrument);
			if (instrument) {
				if (instrument instanceof Tone.Sampler) {
					try {
						await instrument.loaded; // Wait for sampler to load
						console.log(`Sampler for ${instrumentKey} loaded successfully.`);
					} catch (error) {
						console.error(`Error loading sampler for ${instrumentKey}:`, error);
						continue; // Skip this instrument if buffer loading fails
					}
				}
				if (typeof instrument.triggerAttackRelease !== 'function') {
					console.warn(`Instrument ${instrumentKey} does not have triggerAttackRelease method. Skipping this instrument.`);
					continue;
				}
				this.instruments[instrumentKey] = instrument;
				console.log(`Initialized instrument: ${instrumentKey} (${instrumentData.instrument})`);
			} else {
				console.warn(`Instrument ${instrumentData.instrument} for part ${instrumentKey} not found. Skipping this part.`);
				continue;
			}
		}

		// Map section names to bar counts from music_structure
		const sectionBarCounts = {};
		for (const section of music_structure) {
			sectionBarCounts[section.name] = section.bars;
		}

		// Determine the order of sections
		let sectionNames = music_structure.map(section => section.name);

		if (sectionNames.length === 0) {
			console.error("No sections found in song.parts or in instruments' parts.");
			return;
		}

		console.log("Sections to play:", sectionNames);

		// Initialize a variable to keep track of the cumulative musical time
		let cumulativeBars = 0;

		// Iterate over each section in order
		for (const sectionName of sectionNames) {
			console.log(`Scheduling section: ${sectionName}`);

			// Determine the number of bars for this section
			let sectionBars = sectionBarCounts[sectionName] || 4; // Default to 4 bars if not found

			// Define the start time for this section in measures
			const sectionStartTime = cumulativeBars; // in measures

			// Iterate over each instrument
			for (const [instrumentKey, instrumentData] of Object.entries(songObj.instruments)) {
				if (!instrumentData.autoPlay) continue;

				const instrument = this.instruments[instrumentKey];
				if (!instrument) continue;

				const partNotes = instrumentData.parts[sectionName];
				if (!partNotes) continue;

				const isTimedEvents = Array.isArray(partNotes) && partNotes.length > 0 && typeof partNotes[0] === 'object' && 'time' in partNotes[0];

				if (isTimedEvents) {
					// Handle instruments with event objects (time, note, duration)
					const toneEvents = partNotes.map(event => {
						const eventTime = sectionStartTime + event.time; // Adjust event time in measures
						const notes = event.note || event.notes;
						return {
							time: eventTime, // in measures
							note: notes,
							duration: event.duration,
						};
					}).sort((a, b) => a.time - b.time); // Ensure events are in order

					const tonePart = new Tone.Part((time, event) => {
						if (!event.note || !event.duration) {
							console.warn(`Invalid event: ${JSON.stringify(event)}. Skipping.`);
							return;
						}
						console.log(`Instrument: ${instrumentKey}, Note: ${event.note}, Duration: ${event.duration}, Time: ${time}`);
						instrument.triggerAttackRelease(event.note, event.duration, time);
					}, toneEvents.map(event => ({
						time: `${event.time}m`,
						note: event.note,
						duration: event.duration
					}))).start(0);
					tonePart.callback = (time, event) => {
						// Existing code to trigger instrument
						instrument.triggerAttackRelease(event.note, event.duration, time);

						// Store the event in scheduledNotes
						this.scheduledNotes.push({
							instrument: instrumentKey,
							time: time, // Time in seconds
							note: event.note,
							duration: event.duration
						});
					};
					this.loops.push(tonePart);
				} else {
					// Handle instruments with array of note strings
					const noteDuration = '8n'; // Default duration
					const toneEvents = partNotes.map((note, index) => {
						if (!note || typeof note !== 'string') {
							console.warn(`Invalid note at index ${index} for instrument ${instrumentKey}. Skipping.`);
							return null;
						}
						if (note.toLowerCase() === 'rest') {
							return null; // Skip rests
						}
						const timeOffset = Tone.Time(noteDuration).toSeconds() * index;
						const eventTime = Tone.Time(`${sectionStartTime}m`).toSeconds() + timeOffset;
						return {
							time: eventTime,
							note: note,
							duration: noteDuration,
						};
					}).filter(event => event !== null);

					const tonePart = new Tone.Part((time, event) => {
						if (!event.note || !event.duration) {
							console.warn(`Invalid event: ${JSON.stringify(event)}. Skipping.`);
							return;
						}
						console.log(`Instrument: ${instrumentKey}, Note: ${event.note}, Duration: ${event.duration}, Time: ${time}`);
						instrument.triggerAttackRelease(event.note, event.duration, time);
					}, toneEvents).start(0);
					tonePart.callback = (time, event) => {
						// Existing code to trigger instrument
						instrument.triggerAttackRelease(event.note, event.duration, time);

						// Store the event in scheduledNotes
						this.scheduledNotes.push({
							instrument: instrumentKey,
							time: time, // Time in seconds
							note: event.note,
							duration: event.duration
						});
					};
					this.loops.push(tonePart);
				}
				
				
			}

			// Increment cumulativeBars by the number of bars in this section
			cumulativeBars += sectionBars;
		}

		// Start the transport if it's not already started
		if (Tone.Transport.state !== 'started') { 
			Tone.Transport.start();
		}
	}






    handleMusicEvent(instrumentName) {
        const instrument = this.instruments[instrumentName];
        if (!instrument) {
            console.warn(`Instrument ${instrumentName} is not initialized.`);
            return false;
        }
        const currentTime = Tone.Transport.seconds;
        const notes = this.eventNotes[instrumentName];
        if (!notes || notes.length === 0) {
            console.warn(`No notes available for instrument ${instrumentName}`);
            return false;
        }

        // Find the closest note within the hit window
        let closestNote = null;
        let minTimeDifference = Infinity;
        for (const note of notes) {
            const noteTimeInSeconds = note.time;
            const timeDifference = Math.abs(currentTime - noteTimeInSeconds);
            if (timeDifference < minTimeDifference && timeDifference <= this.hitWindow) {
                minTimeDifference = timeDifference;
                closestNote = note;
            }
        }

        if (closestNote) {
            instrument.triggerAttackRelease(closestNote.note, closestNote.duration, Tone.now());
            const noteIndex = notes.indexOf(closestNote);
            if (noteIndex > -1) {
                notes.splice(noteIndex, 1);
            }

            console.log(`Played note ${closestNote.note} on instrument ${instrumentName}`);
            return true;
        } else {
            // No note within hit window
            console.warn(`No note within hit window for instrument ${instrumentName}`);
            return false;
        }
    }

    stopMusic() {
        Tone.Transport.stop();
        this.loops.forEach(loop => loop.dispose());
        this.loops = [];
        this.encounterActive = false;
    }

    pause() {
        Tone.Transport.pause();
    }

    resume() {
        Tone.Transport.start();
    }
	
	
	getTimeToNextBeat() {
        if (Tone.Transport.state !== 'started') {
            return null; // Transport is not running
        }

        // Get the current time in ticks
        const currentTick = Tone.Transport.ticks;

        // Get PPQ (pulses per quarter note)
        const ppq = Tone.Transport.PPQ;

        // Calculate ticks per beat (assuming 4/4 time signature)
        const ticksPerBeat = ppq; // One beat is one quarter note

        // Calculate the number of ticks until the next beat
        const ticksToNextBeat = ticksPerBeat - (currentTick % ticksPerBeat);

        // Convert ticks to seconds
        const timeToNextBeat = Tone.Time(ticksToNextBeat, 'i').toSeconds();

        return timeToNextBeat; // Time in seconds
    }
	
	getTimeToNextNote() {
		if (Tone.Transport.state !== 'started') {
			return null; // Transport is not running
		}

		const currentTime = Tone.Transport.seconds;

		// Filter out past notes
		const upcomingNotes = this.scheduledNotes.filter(event => event.time > currentTime);

		if (upcomingNotes.length === 0) {
			return null; // No upcoming notes
		}

		// Find the next note event
		const nextEvent = upcomingNotes.reduce((prev, curr) => prev.time < curr.time ? prev : curr);

		// Calculate time until the next note
		const timeToNextNote = nextEvent.time - currentTime;

		return {
			timeToNextNote,
			nextEvent
		};
	}
}


function unhighlightBackground() {
	partcan.classList.remove("illuminate-high");
}