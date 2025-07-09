class MusicComposition {
    constructor(parameters = {}) {
		
		console.log('MusicComposition constructor called with parameters:', parameters);
        // Initialize composition parameters
        this.bpm = parameters.bpm || 120;
        this.duration = parameters.duration || 120; // Duration in seconds
        this.key = parameters.key || 'C';
        this.totalBars = Math.floor((this.bpm * this.duration) / 240); // 4 beats per bar
		this.instrumentAssignments = parameters.instrumentAssignments || {};
		this.scales = music_scales;

		this.scaleType = parameters.scaleType || this.selectRandomScaleType();
		this.scale = this.getScale(this.key, this.scaleType) || ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
		
		console.log(`Selected Scale Type: ${this.scaleType}`);
		console.log(`Generated Scale:`, this.scale);
		
		this.availableInstruments = parameters.availableInstruments || {
            lead: ['piano', 'distortedGuitar', 'synthPad', 'electricGuitar', 'saxophone', 'violin'],
            accompaniment: ['piano', 'accordion', 'synthPad', 'acousticGuitar'],
            bass: ['synthPad', 'electricBass', 'doubleBass'],
            percussion: ['piano'], //, 'snare', 'hiHat', 'drums'],
        };
		
    }

    getMelodyRhythmicPatterns() {
        return music_melodyRhythmicPatterns;
    }

    getAccompanimentRhythmicPatterns() {
        return music_accompanimentPatterns;
    }

    // Helper method to get a random pattern from a list
    getRandomPattern(patterns) {
        return patterns[Math.floor(Math.random() * patterns.length)];
    }

    // Helper method to map rhythmic patterns to actual note timings
    mapRhythmicPattern(pattern, baseTime) {
        const mappedPattern = [];
        let currentTime = baseTime;
        pattern.forEach(duration => {
            if (duration === 'rest') {
                currentTime += Tone.Time('8n').toSeconds(); // Assuming rest duration as eighth note
            } else {
                mappedPattern.push({ time: currentTime, duration: duration });
                currentTime += Tone.Time(duration).toSeconds();
            }
        });
        return mappedPattern;
    }

    // Helper method to map rhythmic patterns to actual note timings
    mapRhythmicPatternWithNotes(pattern, baseTime, noteGenerator) {
        const mappedPattern = [];
        let currentTime = baseTime;
        pattern.forEach(duration => {
            if (duration === 'rest') {
                currentTime += Tone.Time('8n').toSeconds(); // Assuming rest duration as eighth note
            } else {
                const note = noteGenerator(); // Function to generate the note
                mappedPattern.push({ time: currentTime, note: note, duration: duration });
                currentTime += Tone.Time(duration).toSeconds();
            }
        });
        return mappedPattern;
    }

	getScale(key, scaleType) {
		console.log(key);
		console.log(scaleType);
		const formattedScaleType = music_scaleTypeMap[scaleType] || 'major';
		const scaleData = tonal.Scale.get(`${key} ${formattedScaleType}`);
		if (!scaleData || !scaleData.notes || scaleData.notes.length === 0) {
			console.error(`Unable to generate scale for key "${key}" and scale type "${formattedScaleType}". Defaulting to C major.`);
			return ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
		}
		console.log(`Scale (${key} ${formattedScaleType}):`, scaleData.notes);
		return scaleData.notes;
	}

    // Select a random instrument from the available list
    selectInstrument(type) {
        const availableInstruments = this.availableInstruments[type];
        if (!availableInstruments || availableInstruments.length === 0) {
            console.warn(`No instruments available for type "${type}". Defaulting to Piano.`);
            return 'piano';
        }
        const selectedInstrument = availableInstruments[Math.floor(Math.random() * availableInstruments.length)];
        console.log(`Selected instrument for ${type}:`, selectedInstrument);
        return selectedInstrument;
    }

    // Generate the entire song
    generateSong(autoPlayConfig = {}) {
        const instruments = {
            lead: this.selectInstrument('lead'),
            accompaniment: this.selectInstrument('accompaniment'),
            bass: this.selectInstrument('bass'),
            percussion: this.selectInstrument('percussion'),
            rhythmGuitar: this.selectInstrument('rhythmGuitar'), // Select rhythm guitar
        };

        // Debugging: Log selected instruments
        console.log('Selected Instruments:', instruments);

        const song = {
            bpm: this.bpm,
            parts: {},
            instruments: {
                lead: {
                    instrument: instruments.lead,
                    parts: {},
                },
                accompaniment: {
                    instrument: instruments.accompaniment,
                    parts: {},
                },
                bass: {
                    instrument: instruments.bass,
                    parts: {},
                },
                percussion: {
                    instrument: instruments.percussion,
                    parts: {},
                },
                rhythmGuitar: { // New instrument role
                    instrument: instruments.rhythmGuitar,
                    parts: {},
                },
            },
        };

        // Assign autoPlay configurations
        song.instruments.lead.autoPlay = autoPlayConfig.melodyInstrument ?? false;
        song.instruments.accompaniment.autoPlay = autoPlayConfig.rhythmGuitarInstrument ?? false;
        song.instruments.bass.autoPlay = autoPlayConfig.harmonyInstrument ?? false;
        song.instruments.percussion.autoPlay = autoPlayConfig.kickInstrument ?? false;
        song.instruments.rhythmGuitar.autoPlay = autoPlayConfig.rhythmGuitar ?? false;

        // Generate and assign sections based on the defined structure
        for (const section of music_structure) {
            this.generateSection(section, song);
        }
        
        console.log("Composed song:");
        console.log(song);
        return song;
    }

    // Generate each section of the song
    generateSection(section, song) {
        const progression = this.selectChordProgression(section.name);
        const chords = this.mapChordDegreesToChords(progression);
        
        // Generate accompaniment
        const accompanimentPattern = this.generateAccompanimentPattern(section.bars, chords);
        song.instruments.accompaniment.parts[section.name] = accompanimentPattern;
        
        // Generate lead melody with higher density
        const leadMelody = this.generateLeadMelody(section.bars, chords);
        song.instruments.lead.parts[section.name] = leadMelody;
        
        // Generate bass pattern
        if (song.instruments.bass.autoPlay) {
            const bassPattern = this.generateBassPattern(chords);
            song.instruments.bass.parts[section.name] = bassPattern;
        }
        
        // Generate percussion pattern
        if (song.instruments.percussion.autoPlay) {
            const percussionPattern = this.generatePercussionPattern(section.bars);
            song.instruments.percussion.parts[section.name] = percussionPattern;
        }

        // Generate rhythm guitar pattern
        if (song.instruments.rhythmGuitar.autoPlay) {
            const rhythmGuitarPattern = this.generateRhythmGuitarPattern(section.bars, chords);
            song.instruments.rhythmGuitar.parts[section.name] = rhythmGuitarPattern;
        }
        
        // Debugging
        console.log(`Section: ${section.name}`);
        console.log("Chord Progression:", chords);
        console.log("Lead Melody:", leadMelody);
		console.log("Accompaniment Pattern:", accompanimentPattern);
        if (song.instruments.bass.autoPlay) {
            console.log("Bass Pattern:", song.instruments.bass.parts[section.name]);
        }
        if (song.instruments.percussion.autoPlay) {
            console.log("Percussion Pattern:", song.instruments.percussion.parts[section.name]);
        }
        if (song.instruments.rhythmGuitar.autoPlay) {
            console.log("Rhythm Guitar Pattern:", song.instruments.rhythmGuitar.parts[section.name]);
        }
    }

	generateLeadMelody(bars, chords) {
		const melody = [];
		const rhythmicPatterns = this.getMelodyRhythmicPatterns();

		let currentTime = 0;

		for (let bar = 0; bar < bars; bar++) {
			const currentChord = chords[bar % chords.length].chordSymbol;
			const chordNotes = this.getChordNotes(currentChord);

			// Select a rhythmic pattern for this bar
			const selectedPattern = this.getRandomPattern(rhythmicPatterns);
			const mappedPattern = this.mapRhythmicPatternWithNotes(selectedPattern, currentTime, () => {
				const isOnChordTone = Math.random() > 0.3;
				let note;
				if (isOnChordTone && chordNotes.length > 0) {
					note = chordNotes[Math.floor(Math.random() * chordNotes.length)];
				} else if (this.scale.length > 0) {
					note = this.scale[Math.floor(Math.random() * this.scale.length)];
				} else {
					note = this.key;
				}
				const octave = 4;
				return `${note}${octave}`;
			});

			melody.push(...mappedPattern);

			// Update currentTime based on the pattern's total duration
			mappedPattern.forEach(event => {
				currentTime = event.time + Tone.Time(event.duration).toSeconds();
			});
		}

		return melody;
	}


	generateAccompanimentPattern(bars, chords) {
		const accompaniment = [];
		const rhythmicPatterns = this.getAccompanimentRhythmicPatterns();

		let currentTime = 0;

		for (let bar = 0; bar < bars; bar++) {
			const currentChord = chords[bar % chords.length].chordSymbol; // e.g., 'Cmaj'
			const chordNotes = this.getChordNotes(currentChord); // ['C', 'E', 'G']

			// Select a rhythmic pattern for this bar
			const selectedPattern = this.getRandomPattern(rhythmicPatterns);
			const mappedPattern = this.mapRhythmicPatternWithNotes(selectedPattern, currentTime, () => {
				// Arpeggiate the chord notes or use a consistent pattern
				const note = chordNotes[Math.floor(Math.random() * chordNotes.length)];
				const octave = 3; // Lower octave for accompaniment
				return `${note}${octave}`;
			});

			mappedPattern.forEach(event => {
				if (event.duration === undefined) return; // Skip rests

				accompaniment.push({
					time: event.time, // Use the event's time
					note: event.note,
					duration: event.duration,
				});

				// Update currentTime based on the duration
				currentTime = event.time + Tone.Time(event.duration).toSeconds();
			});
		}

		return accompaniment;
	}


    // Generate rhythm guitar pattern with power chords
    generateRhythmGuitarPattern(bars, chords) {
        const rhythmGuitar = [];
        const beatsPerBar = 4;
        const noteDuration = '4n'; // Quarter note duration for power chords
        const powerChords = this.generatePowerChords(chords);

        let currentTime = 0;

        for (let bar = 0; bar < bars; bar++) {
            const currentChord = chords[bar % chords.length].chordSymbol; // e.g., 'Cmaj'
            const rootNote = this.getRootFromChord(currentChord); // 'C'
            const powerChordNotes = powerChords[rootNote]; // ['C3', 'G3']

            for (let beat = 0; beat < beatsPerBar; beat++) {
                // Introduce variation every 4 bars
                if (bar % 4 === 0 && beat === 0) {
                    // Add a palm mute or a staccato chord
                    rhythmGuitar.push({
                        time: currentTime,
                        notes: powerChordNotes,
                        duration: '8n', // Shorter duration
                    });
                    currentTime += Tone.Time('8n').toSeconds();
                } else {
                    // Regular power chord
                    rhythmGuitar.push({
                        time: currentTime,
                        notes: powerChordNotes,
                        duration: noteDuration,
                    });
                    currentTime += Tone.Time(noteDuration).toSeconds();
                }
            }
        }

        return rhythmGuitar;
    }

	getRootFromChord(chordSymbol) {
		const match = chordSymbol.match(/^([A-G][#b]?)/);
		if (match) {
			return match[1];
		} else {
			console.error(`Invalid chord symbol "${chordSymbol}". Defaulting to "C".`);
			return 'C';
		}
	}

	generateBassPattern(chords) {
		const bass = [];
		const beatsPerBar = 4;
		const noteDuration = '4n'; // Quarter notes

		let currentTime = 0;

		for (let bar = 0; bar < chords.length; bar++) {
			const currentChord = chords[bar].chordSymbol; // e.g., 'Cmaj'
			const rootNote = this.getRootFromChord(currentChord); // 'C'
			const octave = 2; // Lower octave for bass
			const bassNote = `${rootNote}${octave}`;
			
			for (let beat = 0; beat < beatsPerBar; beat++) {
				let note;
				if (beat === 0 || beat === 2) {
					note = bassNote; // Root note
				} else {
					note = `${rootNote}${octave + 1}`; // Octave up
				}
				bass.push({
					time: currentTime,
					note: note,
					duration: noteDuration,
				});
				currentTime += Tone.Time(noteDuration).toSeconds();
			}
		}
		
		return bass;
	}


    // Generate percussion pattern with standard rock beats
    generatePercussionPattern(bars) {
        const percussion = [];
        const beatsPerBar = 4;
        const subdivisions = 2; // Eighth notes
        const totalSteps = bars * beatsPerBar * subdivisions;
        const bpm = this.bpm;
        const beatDurationInSeconds = 60 / bpm / subdivisions; // Time per subdivision

        let currentTime = 0;

        for (let step = 0; step < totalSteps; step++) {
            const beat = step % (beatsPerBar * subdivisions);

            // Kick on the first and third beats
            if (beat === 0 || beat === 4) {
                percussion.push({ time: currentTime, note: 'C2', duration: '16n' });
            }

            // Snare on the second and fourth beats
            if (beat === 2 || beat === 6) {
                percussion.push({ time: currentTime, note: 'D2', duration: '16n' });
            }

            // Hi-hat on every eighth note
            percussion.push({ time: currentTime, note: 'F#2', duration: '16n' });

            currentTime += beatDurationInSeconds;
        }

        return percussion;
    }

    // Select a chord progression based on the section
    selectChordProgressionForSection(sectionName) {
        const progression = music_sectionProgressions[sectionName] || ['I', 'IV', 'V', 'I'];
        return progression;
    }

	mapChordDegreesToChords(progression) {
		const chords = progression.map(degree => {
			const chordName = this.getChordFromDegree(degree);
			const voicing = this.generateChordVoicing(chordName);
			return { chordSymbol: chordName, voicing };
		});
		return chords;
	}

	getChordFromDegree(degree) {
		const chordQuality = music_degreeMap[degree] || 'maj';
		const scaleIndex = this.degreeToScaleIndex(degree);
		const rootNote = this.scale[scaleIndex];
		
		console.log(`Degree: ${degree}, Scale Index: ${scaleIndex}, Root Note: ${rootNote}, Chord Quality: ${chordQuality}`);
		
		if (!rootNote) {
			console.error(`Root note for degree "${degree}" is undefined. Defaulting to "C".`);
			return `C${chordQuality}`;
		}
		return `${rootNote}${chordQuality}`;
	}

	degreeToScaleIndex(degree) {
		const index = music_degreeIndices[degree];
		if (index === undefined || index < 0 || index >= this.scale.length) {
			console.error(`Invalid degree "${degree}". Defaulting to index 0.`);
			return 0;
		}
		return index;
	}

    // Get the notes of a chord using Tonal.js
    getChordNotes(chordSymbol) {
        return tonal.Chord.get(chordSymbol).notes;
    }

	generatePowerChords(chords) {
		const powerChords = {};
		chords.forEach(chordObj => {
			const root = this.getRootFromChord(chordObj.chordSymbol);
			if (!root) {
				console.error(`Root note for chord "${chordObj.chordSymbol}" is undefined. Skipping power chord generation.`);
				return;
			}
			if (!powerChords[root]) {
				try {
					// Define power chord as root and perfect fifth
					const fifth = tonal.transpose(root + '3', 'P5'); // Corrected line
					powerChords[root] = [`${root}3`, fifth];
				} catch (error) {
					console.error(`Error generating fifth for root "${root}":`, error);
					powerChords[root] = [`${root}3`]; // Fallback to root note if error occurs
				}
			}
		});
		return powerChords;
	}


	getMotifs() {
		return music_motifs;
	}
	getRandomMotif() {
		const motifs = this.getMotifs();
		return motifs[Math.floor(Math.random() * motifs.length)];
	}
	generateDynamicMotif(length = 4) {
		const motif = [];
		for (let i = 0; i < length; i++) {
			const note = this.scale[Math.floor(Math.random() * this.scale.length)];
			const octave = 4 + Math.floor(Math.random() * 2); // Octaves 4 and 5
			motif.push(`${note}${octave}`);
		}
		return motif;
	}
	generateEnhancedMotif(motif) {
		const enhancedMotif = motif.map(note => {
			// Use Tonal.js to add embellishments, such as passing tones or neighbor tones
			const pitchClass = tonal.Note.pitchClass(note);
			const octave = tonal.Note.octave(note);
			const randomInterval = Math.random() > 0.5 ? 'M2' : 'm2'; // Major 2nd or minor 2nd
			const newNote = tonal.Interval.distance(pitchClass, randomInterval) + octave;
			return newNote;
		});
		return enhancedMotif;
	}
	
	selectChordProgression(sectionName) {
        const progressions = {
            intro: ['I', 'IV', 'V', 'I'],
            verse: ['vi', 'IV', 'I', 'V'],
            chorus: ['I', 'V', 'vi', 'IV'],
            bridge: ['ii', 'V', 'I', 'IV'],
            outro: ['I', 'IV', 'V', 'I'],
        };
        
        const progression = progressions[sectionName] || ['I', 'IV', 'V', 'I'];
        return progression;
    }

    // Get phrases or motifs based on the section
    getPhrasesForSection(sectionName) {
        switch (sectionName) {
            case 'intro':
                return [
                    [this.key + '4', this.key + '4', this.key + '4', this.key + '4'],
                ];
            case 'verse':
                return [
                    [this.key + '4', this.scale[1] + '4', this.scale[2] + '4', this.scale[3] + '4'],
                    [this.scale[3] + '4', this.scale[2] + '4', this.scale[1] + '4', this.key + '4'],
                ];
            case 'chorus':
                return [
                    [this.scale[4] + '4', this.scale[5] + '4', this.scale[6] + '4', this.scale[4] + '4'],
                    [this.scale[5] + '4', this.scale[4] + '4', this.scale[3] + '4', this.scale[2] + '4'],
                ];
            case 'bridge':
                return [
                    [this.scale[2] + '4', this.scale[4] + '4', this.scale[6] + '4', this.scale[1] + '5'],
                ];
            case 'outro':
                return [
                    [this.key + '4', this.key + '4', this.key + '4', this.key + '4'],
                ];
            default:
                return [
                    [this.key + '4', this.scale[1] + '4', this.scale[2] + '4', this.scale[3] + '4'],
                ];
        }
    }

    // Parsing function
    parseChordName(chordName) {
        const regex = /^([A-G][#b]?)(.*)$/;
        const match = chordName.match(regex);
        if (match) {
            const root = match[1];
            let chordType = match[2];
            if (chordType === "") chordType = "maj"; // Default to major
            return { root, chordType };
        } else {
            throw new Error('Invalid chord name: ' + chordName);
        }
    }

	selectRandomScaleType() {
		const scaleTypes = Object.keys(this.scales);
		return scaleTypes[Math.floor(Math.random() * scaleTypes.length)];
	}

	// Helper method to determine whether to use sharps or flats
	shouldUseSharps(key) {
		// Keys that typically use sharps
		const sharpKeys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
		// Keys that typically use flats
		const flatKeys = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];

		if (sharpKeys.includes(key)) {
			return true;
		} else if (flatKeys.includes(key)) {
			return false;
		} else {
			// Default to sharps if the key is not recognized
			return true;
		}
	}

	getChordIntervals(chordType) {
		switch (chordType) {
			case 'maj':
				return [0, 4, 7]; // Root, Major Third, Perfect Fifth
			case 'min':
				return [0, 3, 7]; // Root, Minor Third, Perfect Fifth
			case 'dim':
				return [0, 3, 6]; // Root, Minor Third, Diminished Fifth
			case 'aug':
				return [0, 4, 8]; // Root, Major Third, Augmented Fifth
			case 'maj7':
				return [0, 4, 7, 11]; // Major 7th
			case 'min7':
				return [0, 3, 7, 10]; // Minor 7th
			case '7':
				return [0, 4, 7, 10]; // Dominant 7th
			case 'maj9':
				return [0, 4, 7, 11, 14]; // Major 9th
			case 'min9':
				return [0, 3, 7, 10, 14]; // Minor 9th
			case 'sus2':
				return [0, 2, 7]; // Root, Major 2nd, Perfect Fifth
			case 'sus4':
				return [0, 5, 7]; // Root, Perfect 4th, Perfect Fifth
			case 'add9':
				return [0, 4, 7, 14]; // Root, Major Third, Perfect Fifth, Major 9th
			case 'dim7':
				return [0, 3, 6, 9]; // Root, Minor Third, Diminished Fifth, Diminished Seventh
			case 'halfDim7':
				return [0, 3, 6, 10]; // Root, Minor Third, Diminished Fifth, Minor Seventh
			case 'minMaj7':
				return [0, 3, 7, 11]; // Root, Minor Third, Perfect Fifth, Major Seventh
			// Add other chord types as needed
			default:
				throw new Error(`Unknown chord type "${chordType}"`);
		}
	}
	generateChordVoicing(chordSymbol) {
		// Get chord tones
		const chordTones = tonal.Chord.get(chordSymbol).notes;

		// Create a voicing by inversion (e.g., first inversion)
		const firstInversion = [...chordTones.slice(1), chordTones[0] + '4']; // Move root to the next octave

		return firstInversion;
	}

	optimizeChordTransitions(chords) {
		let lastChord = null;
		return chords.map(chord => {
			if (lastChord) {
				// Rearrange chord notes to minimize movement
				chord = this.rearrangeChordNotes(chord, lastChord);
			}
			lastChord = chord;
			return chord;
		});
	}

	rearrangeChordNotes(chord, lastChord) {
		// Ensure both chords have the same number of notes
		const chordLength = Math.min(chord.length, lastChord.length);

		// Convert chord notes to MIDI numbers
		const chordMidi = chord.slice(0, chordLength).map(note => Tone.Frequency(note).toMidi());
		const lastChordMidi = lastChord.slice(0, chordLength).map(note => Tone.Frequency(note).toMidi());

		// Rearrange chord notes to minimize the distance from lastChord
		const rearrangedMidi = [];
		const usedIndices = new Set();

		for (let i = 0; i < chordMidi.length; i++) {
			let minDifference = Infinity;
			let bestIndex = -1;
			for (let j = 0; j < chordMidi.length; j++) {
				if (usedIndices.has(j)) continue;
				const difference = Math.abs(chordMidi[j] - lastChordMidi[i]);
				if (difference < minDifference) {
					minDifference = difference;
					bestIndex = j;
				}
			}
			usedIndices.add(bestIndex);
			rearrangedMidi.push(chordMidi[bestIndex]);
		}

		// Adjust octaves to further minimize movement
		for (let i = 0; i < rearrangedMidi.length; i++) {
			let diff = rearrangedMidi[i] - lastChordMidi[i];
			if (diff > 6) {
				rearrangedMidi[i] -= 12;
			} else if (diff < -6) {
				rearrangedMidi[i] += 12;
			}
		}

		// Convert MIDI numbers back to note names
		const rearrangedChord = rearrangedMidi.map(midi => Tone.Frequency(midi, 'midi').toNote());

		return rearrangedChord;
	}

    // Adjust getPowerChords method
    getPowerChords() {
        // Define power chords for roots in the scale
        const powerChords = {};
        for (const note of this.scale) {
            powerChords[note] = [
                note + '3',
                Tone.Frequency(note + '3').transpose(7).toNote() // Transpose by 7 semitones to get the fifth
            ];
        }
        return powerChords;
    }

    // Helper method to pick a random stepwise note based on the last note
    pickRandomStepwiseNote(lastNote) {
        const scaleNotes = this.scale.map(note => Tone.Frequency(note + '4').toMidi());
        const lastMidi = Tone.Frequency(lastNote).toMidi();
        const lastIndex = scaleNotes.indexOf(lastMidi % 12);

        let possibleIndices = [];
        if (lastIndex > 0) possibleIndices.push(lastIndex - 1);
        possibleIndices.push(lastIndex);
        if (lastIndex < scaleNotes.length - 1) possibleIndices.push(lastIndex + 1);

        const newIndex = possibleIndices[Math.floor(Math.random() * possibleIndices.length)];
        const newNoteMidi = scaleNotes[newIndex];
        return Tone.Frequency(newNoteMidi, "midi").toNote();
    }

	// unused?
	getChordTypeForDegree(degree) {
		// Extract the base degree and any suffix
		const match = degree.match(/^([ivIV]+)([\w+#°]*)$/);
		if (!match) {
			throw new Error(`Invalid degree format "${degree}"`);
		}
		let baseDegree = match[1];
		const suffix = match[2] || '';

		// Use the baseDegree with suffix to construct the chordKey
		const chordKey = `${baseDegree}${suffix}`;

		// Normalize scale type
		const scaleTypeNormalized = this.scaleType.replace(/\s+/g, '').toLowerCase();

		const qualitiesForScale = chordQualities[scaleTypeNormalized];
		if (!qualitiesForScale) {
			throw new Error(`Chord qualities not defined for scale type "${this.scaleType}".`);
		}

		console.log(qualitiesForScale);

		let chordType = qualitiesForScale[chordKey];

		if (!chordType) {
			// If specific chord type not found, try without suffix
			chordType = qualitiesForScale[baseDegree];
		}

		if (!chordType) {
			throw new Error(`Invalid degree "${degree}" for scale type "${this.scaleType}".`);
		}

		return chordType;
	}

	transposeNote(note, interval) {
		return Note.transpose(note, Interval.fromSemitones(interval));
	}

}
