
const RhythmXConductor = {

    // ==========================================
    // MUSIC SETTINGS
    // ==========================================

    bpm: 120,

    songPosition: 0,

    playing: false,

    // ==========================================
    // TIMING
    // ==========================================

    crochet: 500,
    stepCrochet: 125,

    currentBeat: 0,
    currentStep: 0,

    lastBeat: -1,
    lastStep: -1,

    // ==========================================
    // INITIALIZE
    // ==========================================

    init(bpm = 120) {
        this.setBPM(bpm);

        this.songPosition = 0;
        this.currentBeat = 0;
        this.currentStep = 0;

        this.lastBeat = -1;
        this.lastStep = -1;

        console.log("[RhythmX] Conductor initialized.");
    },

    // ==========================================
    // SET BPM
    // ==========================================

    setBPM(bpm) {
        if (!Number.isFinite(bpm) || bpm <= 0) {
            console.error("[RhythmX] Invalid BPM:", bpm);
            return;
        }

        this.bpm = bpm;

        this.crochet = 60000 / this.bpm;
        this.stepCrochet = this.crochet / 4;

        console.log(`[RhythmX] BPM set to ${this.bpm}`);
    },

    // ==========================================
    // START
    // ==========================================

    start() {
        this.songPosition = 0;

        this.currentBeat = 0;
        this.currentStep = 0;

        this.lastBeat = -1;
        this.lastStep = -1;

        this.playing = true;

        console.log("[RhythmX] Conductor started.");
    },

    // ==========================================
    // STOP
    // ==========================================

    stop() {
        this.playing = false;
        this.songPosition = 0;

        this.currentBeat = 0;
        this.currentStep = 0;

        this.lastBeat = -1;
        this.lastStep = -1;
    },

    // ==========================================
    // PAUSE
    // ==========================================

    pause() {
        this.playing = false;
    },

    // ==========================================
    // RESUME
    // ==========================================

    resume() {
        this.playing = true;
    },

    // ==========================================
    // UPDATE MUSIC CLOCK
    // ==========================================

    update(deltaTime) {
        if (!this.playing) return;

        this.songPosition += deltaTime * 1000;

        this.currentBeat = Math.floor(
            this.songPosition / this.crochet
        );

        this.currentStep = Math.floor(
            this.songPosition / this.stepCrochet
        );

        if (this.currentBeat !== this.lastBeat) {
            this.lastBeat = this.currentBeat;

            window.dispatchEvent(
                new CustomEvent("rhythmx-beat", {
                    detail: {
                        beat: this.currentBeat,
                        songPosition: this.songPosition
                    }
                })
            );
        }

        if (this.currentStep !== this.lastStep) {
            this.lastStep = this.currentStep;

            window.dispatchEvent(
                new CustomEvent("rhythmx-step", {
                    detail: {
                        step: this.currentStep,
                        songPosition: this.songPosition
                    }
                })
            );
        }
    },

    // ==========================================
    // TIME CONVERSION
    // ==========================================

    beatToMilliseconds(beats) {
        return beats * this.crochet;
    },

    millisecondsToBeats(milliseconds) {
        return milliseconds / this.crochet;
    }
};

window.RhythmXConductor = RhythmXConductor;
