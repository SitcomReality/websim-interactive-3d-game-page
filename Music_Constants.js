const { Scale, Chord, Note, Interval } = Tonal;
tonal = Tonal;

const degreeToScaleIndexMap = {
    'I': 0,
    'ii': 1,
    'iii': 2,
    'IV': 3,
    'V': 4,
    'vi': 5,
    'vii': 6,
    'i': 0,
    'ii': 1,
    'III': 2,
    'iv': 3,
    'v': 4,
    'VI': 5,
    'VII': 6,
};

const chordQualities = {
	major: {
		'I': 'maj',
		'I7': '7',
		'I9': 'maj9',
		'ii': 'min',
		'ii7': 'min7',
		'iii': 'min',
		'IV': 'maj',
		'IV7': '7',
		'V': 'maj',
		'V7': '7',
		'vi': 'min',
		'vi7': 'min7',
		'vii': 'dim',
	},
    naturalminor: {
        'i': 'min',
        'ii°': 'dim',
        'III': 'maj',
        'iv': 'min',
        'v': 'min',
        'VI': 'maj',
        'VII': 'maj',
    },
	harmonicminor: {
		'i': 'min',
		'I': 'min', 
		'ii°': 'dim',
		'iii+': 'aug',
		'III+': 'aug',
		'iv': 'min',
		'V': 'maj',
		'VI': 'maj',
		'vii°': 'dim',
		'V7': '7',
		'VII': 'maj',
		'iii+7': 'aug',
	},
	dorian: {
		'i': 'min',
		'ii': 'min',
		'III': 'maj',
		'iv': 'min',
		'IV': 'maj',
		'V': 'min',      
        'V7': 'min7',     // '7' If you want a dominant 7th chord
		'v': 'min',
		'vi°': 'dim',
		'VII': 'maj',
		'i7': 'min7',
		'VII7': '7',
		'VI': 'maj',
	},
	mixolydian: {
		'I': 'maj',
		'II': 'min',
		'iii': 'min',
		'IV': 'maj',
		'iv': 'maj',
		'v': 'min',
		'vi°': 'dim',
		'VII': 'maj',
		'V': 'min',
		'vi': 'min',
		'V7': '7',
		'I7': '7',
	},
	melodicminor: {
		'i': 'minMaj7',
		'I': 'minMaj7',
		'ii': 'min7',
		'III': 'maj',
		'III+': 'maj7#5',
		'IV': '7',
		'iv': 'maj',
		'v': 'min',
		'V': '7',
		'vi°': 'm7b5',
		'vii°': 'm7b5',
		'VI': 'maj',
		'VII': 'maj',
	},
};

const progressions = {
	major: [
		['I', 'IV', 'V', 'I'],
		['I', 'vi', 'IV', 'V'],
		['ii', 'V', 'I', 'vi'],
		['I', 'V', 'vi', 'IV'],
		['I', 'iii', 'IV', 'V'],
		['ii', 'V', 'vi', 'iii'],
		['I', 'IV', 'I', 'V'],
		['I', 'IV', 'V7', 'I'],
		['I9', 'vi', 'IV', 'V7'],
		['ii', 'V7', 'I', 'vi'],
		['I', 'V7', 'vi', 'IV'],
		['I', 'iii', 'IV', 'V7'],
		['ii', 'V7', 'vi', 'iii'],
		['I', 'IV', 'I9', 'V7'],
	],
	naturalminor: [
		['i', 'iv', 'v', 'i'],
		['i', 'VI', 'III', 'VII'],
		['i', 'VII', 'VI', 'VII'],
		['i', 'iv', 'VII', 'III'],
		['i', 'VI', 'v', 'VII'],
		['i', 'iv', 'v', 'iv'],
		['i', 'v', 'VII', 'iv'],
		['i', 'iv', 'i', 'v'],
		['i', 'VI', 'III', 'VII'],
		['i', 'VII', 'VI', 'v'],
	],
	harmonicminor: [
		['i', 'iv', 'V', 'i'],
		['i', 'VI', 'V', 'i'],
		['i', 'iv', 'V', 'VII'],
		['i', 'V', 'VII', 'i'],
		['i', 'III+', 'iv', 'V'],
		['i', 'iv', 'III+', 'V'],
		['i', 'III+', 'VI', 'VII'],
		['i', 'iv', 'V7', 'i'],
		['i7', 'VI', 'V7', 'i'],
		['i', 'V7', 'VII', 'i'],
		['iii+7', 'iv7', 'V7', 'i'],
	],
	melodicminor: [
		['i', 'ii', 'V', 'i'],
		['i', 'IV', 'v', 'i'],
		['i', 'IV', 'V', 'i'],
		['i', 'vi°', 'ii°', 'V'],
		['i', 'VII', 'VI', 'V'],
		['i', 'ii°', 'V', 'i'],
		['i', 'III', 'iv', 'V'],
		['i', 'IV', 'V7', 'i'],
	],
	dorian: [
		['i', 'IV', 'v', 'i'],
		['i', 'VI', 'III', 'VII'],
		['i', 'VII', 'VI', 'VII'],
		['i', 'III', 'iv', 'v'],
		['i', 'iv', 'VII', 'III'],
		['i', 'V', 'VII', 'III'],
		['i', 'IV', 'V7', 'i'],
	],
	mixolydian: [
		['I', 'VII', 'IV', 'I'],
		['I', 'IV', 'v', 'I'],
		['I', 'vi', 'IV', 'V'],
		['I', 'v', 'IV', 'I'],
		['I', 'IV', 'I', 'V'],
		['I', 'V', 'vi', 'IV'],
		['I', 'V', 'IV', 'V'],
		['I', 'V7', 'IV', 'I'],
		['I7', 'VII', 'IV7', 'I'],
	],
	// Add more scales and their progressions as needed
};

const music_motifs = [
            ['C4', 'D4', 'E4', 'G4'],
            ['E4', 'D4', 'C4', 'A3'],
            ['G4', 'E4', 'D4', 'C4'],
            ['C4', 'E4', 'G4', 'E4'],
            ['D4', 'F4', 'A4', 'F4'],
            ['E4', 'G4', 'B4', 'G4'],
            ['F4', 'A4', 'C5', 'A4'],
            ['G4', 'B4', 'D5', 'B4'],
            ['A4', 'C5', 'E5', 'C5'],
            ['B4', 'D5', 'F5', 'D5'],
            ['C5', 'E5', 'G5', 'E5'],
            ['C4', 'B3', 'A3', 'G3'],
            ['G3', 'A3', 'B3', 'C4'],
            ['C4', 'A3', 'D4', 'G3'],
            ['C4', 'E4', 'D4', 'G4'],
            ['D4', 'C4', 'B3', 'A3'],
            ['F4', 'E4', 'D4', 'C4'],
            ['G4', 'F4', 'E4', 'D4'],
            ['A4', 'G4', 'F4', 'E4'],
            ['B4', 'A4', 'G4', 'F4'],
            ['C5', 'B4', 'A4', 'G4'],
];
		
const music_degreeMap = {
	'I': 'maj',
	'ii': 'min',
	'iii': 'min',
	'IV': 'maj',
	'V': 'maj',
	'vi': 'min',
	'vii°': 'dim',
};

const music_sectionProgressions = {
	intro: ['I', 'IV', 'V', 'I'],
	verse: ['vi', 'IV', 'I', 'V'],
	chorus: ['I', 'V', 'vi', 'IV'],
	bridge: ['ii', 'V', 'I', 'IV'],
	outro: ['I', 'IV', 'V', 'I'],
};

const music_degreeIndices = {
	'I': 0,
	'ii': 1,
	'iii': 2,
	'IV': 3,
	'V': 4,
	'vi': 5,
	'vii°': 6,
	'i': 0,
	'ii°': 1,
	'III': 2,
	'iv': 3,
	'v': 4,
	'VI': 5,
	'VII': 6,
};

const music_melodyRhythmicPatterns = [
	['4n', '4n', '4n', '4n'], // All quarter notes
	['8n', '8n', '8n', '8n', '8n', '8n', '8n', '8n'], // All eighth notes
	['4n', '8n', '8n', '4n'], // Quarter, two eighths, quarter
	['8n', '8n', '4n', '8n', '8n'], // Two eighths, quarter, two eighths
	['4n', '4n', '8n', '8n', '4n'], // Quarter, quarter, two eighths, quarter
	['16n', '8n', '8n', '4n', '8n', '8n', '4n'], // Mixed durations
];

const music_accompanimentPatterns = [
	['8n', '8n', '8n', '8n'], // Continuous eighth notes
	['4n', '4n', '4n', '4n'], // Continuous quarter notes
	['4n', '8n', 'rest', '8n'], // Quarter, eighth, rest, eighth
	['8n', 'rest', '8n', 'rest'], // Eighth, rest, eighth, rest
	['16n', '16n', '8n', 'rest', '8n'], // Mixed durations with rests
];

const music_scales = {
	major: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
	naturalMinor: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb'],
	harmonicMinor: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'B'],
	melodicMinor: ['C', 'D', 'Eb', 'F', 'G', 'A', 'B'],
	dorian: ['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb'],
	mixolydian: ['C', 'D', 'E', 'F', 'G', 'A', 'Bb'],
};

const music_scaleTypeMap = {
	major: 'major',
	naturalMinor: 'natural minor',
	harmonicMinor: 'harmonic minor',
	melodicMinor: 'melodic minor',
	dorian: 'dorian',
	mixolydian: 'mixolydian',
};

const music_structure = [
	{ name: 'intro', bars: 8 },
	{ name: 'verse', bars: 10 },
	{ name: 'chorus', bars: 10 },
	{ name: 'bridge', bars: 10 },
	{ name: 'chorus', bars: 10 },
	{ name: 'outro', bars: 12 },
];