class MusicInstrumentManager {
    constructor() {
        this.destination = new Tone.Gain().toDestination();
        this.reverb = new Tone.Reverb({ decay: 2, wet: 0.3 }).connect(this.destination);
        this.reverb.generate();
		
        // Presets for instruments with default parameters
        this.presets = {
            piano: {
                type: 'Synth',
                options: {
                    oscillator: { type: 'triangle' },
                    envelope: { attack: 0.02, decay: 0.3, sustain: 0.5, release: 1 },
                    volume: -10,
                },
                effects: [
                    { type: 'Filter', options: { frequency: 5000, type: 'lowpass', Q: 1 } },
                ],
            },
            accordion: {
                type: 'PolySynth',
                options: {
                    oscillator: { type: 'square' },
                    envelope: { attack: 0.1, decay: 0.2, sustain: 0.4, release: 1.5 },
                    detune: 5,
                    volume: -15,
                },
            },
            distortedGuitar: {
                type: 'Synth',
                options: {
                    oscillator: { type: 'sawtooth' },
                    envelope: { attack: 0.001, decay: 0.1, sustain: 0.4, release: 0.5 },
                    volume: -12,
                },
                effects: [
                    { type: 'Distortion', options: { distortion: 0.7 } },
                    { type: 'Filter', options: { frequency: 200, type: 'highpass', Q: 1 } },
                ],
            },
            drums: {
                type: 'MembraneSynth',
                options: {
                    pitchDecay: 0.05,
                    octaves: 10,
                    oscillator: { type: 'sine' },
                    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 1.4 },
                    volume: -4,
                },
            },
            saxophone: {
                type: 'NoiseSynth',
                options: {
                    noise: { type: 'white' },
                    envelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.2 },
                    volume: -10,
                },
            },
            hiHat: {
                type: 'MetalSynth',
                options: {
                    frequency: 400,
                    envelope: { attack: 0.001, decay: 0.1, release: 0.1 },
                    harmonicity: 5.1,
                    modulationIndex: 32,
                    resonance: 4000,
                    octaves: 1.5,
                    volume: -18,
                },
            },
            synthPad: {
                type: 'PolySynth',
                options: {
                    oscillator: { type: 'sawtooth' },
                    envelope: { attack: 0.1, decay: 1, sustain: 0.8, release: 0.5 },
                    volume: -18,
                },
                effects: [
                    { type: 'Reverb', options: { decay: 3, wet: 0.5 } },
                    { type: 'Chorus', options: { frequency: 1.5, delayTime: 3.5, depth: 0.7, wet: 0.5 } },
                ],
            },
            violin: {
                type: 'Sampler',
                options: {
                    urls: {
						"C4": `data:audio/mp3;base64,${violinC4}`,
						"D#4": `data:audio/mp3;base64,${violinDs4}`,
						"F#4": `data:audio/mp3;base64,${violinFs4}`,
						"A4": `data:audio/mp3;base64,${violinA4}`,
                    },
                    release: 1,
                    baseUrl: "../music/",
                    volume: -6,
                },
            },
			electricGuitar: {
				type: 'Synth',
				options: {
					oscillator: { type: 'square' },
					envelope: { attack: 0.02, decay: 0.3, sustain: 0.5, release: 1 },
					volume: -10,
				},
				effects: [
					{ type: 'Distortion', options: { distortion: 0.8 } },
					{ type: 'Filter', options: { frequency: 1200, type: 'highpass', Q: 1 } },
				],
			},
			acousticGuitar: {
				type: 'Synth',
				options: {
					oscillator: { type: 'triangle' },
					envelope: { attack: 0.05, decay: 0.4, sustain: 0.6, release: 1.2 },
					volume: -12,
				},
				effects: [
					{ type: 'Reverb', options: { decay: 2.5, wet: 0.4 } },
				],
			},
			electricBass: {
				type: 'Synth',
				options: {
					oscillator: { type: 'sine' },
					envelope: { attack: 0.01, decay: 0.2, sustain: 0.7, release: 0.8 },
					volume: -8,
				},
			},
			/*
			drums: {
				type: 'Sampler',
				options: {
					urls: {
						"C1": `data:audio/mp3;base64,${kickSample}`,
						"D1": `data:audio/mp3;base64,${snareSample}`,
						"E1": `data:audio/mp3;base64,${hiHatSample}`,
						// Add more drum samples as needed
					},
					release: 1,
					baseUrl: "../music/drums/",
					volume: -5,
				},
			}, */
			/*
			saxophone: {
				type: 'Sampler',
				options: {
					urls: {
						"C4": `data:audio/mp3;base64,${saxC4}`,
						"D#4": `data:audio/mp3;base64,${saxDs4}`,
						"F#4": `data:audio/mp3;base64,${saxFs4}`,
						"A4": `data:audio/mp3;base64,${saxA4}`,
					},
					release: 1,
					baseUrl: "../music/saxophone/",
					volume: -6,
				},
			}, */
			doubleBass: {
				type: 'Synth',
				options: {
					oscillator: { type: 'sine' },
					envelope: { attack: 0.01, decay: 0.3, sustain: 0.8, release: 1 },
					volume: -10,
				},
			},
        };

        // Initialize instruments container
        this.instruments = {};
    }

    // Method to initialize all instruments based on presets
    async initializeInstruments() {
        const instrumentPromises = Object.entries(this.presets).map(async ([name, preset]) => {
            try {
                this.instruments[name] = await this.createInstrument(preset);
                console.log(`Initialized instrument: ${name}`);
            } catch (error) {
                console.error(`Error initializing instrument ${name}:`, error);
            }
        });

        await Promise.all(instrumentPromises);
    }

    // Method to create an instrument based on a preset
    async createInstrument(preset) {
        let instrument;

        // Create the instrument based on its type
        switch (preset.type) {
            case 'Synth':
                instrument = new Tone.Synth(preset.options);
                break;
            case 'PolySynth':
                instrument = new Tone.PolySynth(Tone.Synth, preset.options);
                break;
            case 'MembraneSynth':
                instrument = new Tone.MembraneSynth(preset.options);
                break;
            case 'NoiseSynth':
                instrument = new Tone.NoiseSynth(preset.options);
                break;
            case 'MetalSynth':
                instrument = new Tone.MetalSynth(preset.options);
                break;
            case 'Sampler':
				instrument = new Tone.Sampler(preset.options).toDestination();
				// Wait for the samples to load before proceeding
				await instrument.toDestination().loaded;
				break;
            default:
                throw new Error(`Instrument type ${preset.type} is not recognized`);
        }

        // Apply effects if any
        let instrumentChain = instrument;
        if (preset.effects) {
            for (const effectPreset of preset.effects) {
                const effect = this.createEffect(effectPreset);
                instrumentChain.connect(effect);
                instrumentChain = effect;
            }
        }

        // Connect to the reverb and destination
		if (preset.type !== 'Sampler') { // Samplers are already connected to destination
			instrumentChain.connect(this.reverb);
		}

        return instrument;
    }

	createEffect(effectPreset) {
		let effect;

		switch (effectPreset.type) {
			case 'Distortion':
				effect = new Tone.Distortion(effectPreset.options.distortion);
				break;
			case 'Filter':
				effect = new Tone.Filter(effectPreset.options);
				break;
			case 'Reverb':
				effect = new Tone.Reverb(effectPreset.options).toDestination();
				effect.generate(); // Pre-generate the reverb
				break;
			case 'Chorus':
				effect = new Tone.Chorus(effectPreset.options.frequency, effectPreset.options.delayTime, effectPreset.options.depth).toDestination();
				effect.start();
				break;
			case 'Delay':
				effect = new Tone.FeedbackDelay(effectPreset.options.delayTime, effectPreset.options.feedback).toDestination();
				break;
			default:
				throw new Error(`Effect type ${effectPreset.type} is not recognized`);
		}

		return effect;
	}

    // Method to get an instrument by name
    getInstrument(name) {
        return this.instruments[name];
    }

    // Method to change an instrument's preset dynamically
    async changeInstrumentPreset(name, newPresetName) {
        if (!this.presets[newPresetName]) {
            throw new Error(`Preset ${newPresetName} does not exist`);
        }
        // Dispose of the old instrument
        if (this.instruments[name]) {
            this.instruments[name].dispose();
        }
        // Create the new instrument
        this.instruments[name] = await this.createInstrument(this.presets[newPresetName]);
    }

    // Method to generate a random instrument (optional)
    generateRandomInstrument() {
        const oscillatorTypes = ['sine', 'square', 'triangle', 'sawtooth'];
        const oscillatorType = oscillatorTypes[Math.floor(Math.random() * oscillatorTypes.length)];

        const randomInstrument = new Tone.Synth({
            oscillator: { type: oscillatorType },
            envelope: {
                attack: Math.random() * 0.5,
                decay: Math.random() * 0.5,
                sustain: Math.random(),
                release: Math.random() * 2,
            },
            volume: Math.floor(Math.random() * -20),
        }).toDestination();

        // Optionally, add some random effects
        const effects = ['Distortion', 'Filter', 'Reverb', 'Chorus'];
        const selectedEffect = effects[Math.floor(Math.random() * effects.length)];
        const effectOptions = {
            distortion: 0.4,
            frequency: 1000,
            type: 'lowpass',
            Q: 1,
            decay: 2,
            wet: 0.3,
            frequencyChorus: 1.5,
            delayTime: 3.5,
            depth: 0.7,
            feedback: 0.5,
        };

        const effectPreset = { type: selectedEffect, options: {} };
        switch (selectedEffect) {
            case 'Distortion':
                effectPreset.options = { distortion: effectOptions.distortion };
                break;
            case 'Filter':
                effectPreset.options = { frequency: effectOptions.frequency, type: effectOptions.type, Q: effectOptions.Q };
                break;
            case 'Reverb':
                effectPreset.options = { decay: effectOptions.decay, wet: effectOptions.wet };
                break;
            case 'Chorus':
                effectPreset.options = { frequency: effectOptions.frequencyChorus, delayTime: effectOptions.delayTime, depth: effectOptions.depth, wet: effectOptions.wet };
                break;
            // Add more effects as needed
        }

        const effect = this.createEffect(effectPreset);
        randomInstrument.connect(effect);

        return randomInstrument;
    }
}
