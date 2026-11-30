
const RhythmXPyHandler = {
    server: "http://127.0.0.1:8000",

    songs: [],
    currentSong: null,
    audio: null,

    loaded: false,

    // ----------------------------------------
    // FETCH SONG LIST
    // ----------------------------------------

    async fetchSongs() {
        try {
            const response = await fetch(
                `${this.server}/api/songs`
            );

            if (!response.ok) {
                throw new Error("Could not fetch songs.");
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error);
            }

            this.songs = data.songs;

            console.log(
                "[RhythmX] Songs discovered:",
                this.songs
            );

            return this.songs;

        } catch (error) {
            console.error("[RhythmX] Song discovery failed:", error);
            throw error;
        }
    },

    // ----------------------------------------
    // LOAD A PSYCH ENGINE CHART
    // ----------------------------------------

    async loadSong(songName, difficulty) {
        try {
            this.loaded = false;

            const params = new URLSearchParams({
                song: songName,
                difficulty: difficulty
            });

            const response = await fetch(
                `${this.server}/api/chart?${params}`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.error || "Chart loading failed."
                );
            }

            const chart = data.chart;

            // Stop previous audio.
            if (this.audio) {
                this.audio.pause();
                this.audio = null;
            }

            // Clear previous notes.
            RhythmXNotes.clear();

            // Set chart BPM.
            RhythmXConductor.init(chart.bpm);

            // Convert chart notes into RhythmX notes.
            for (const chartNote of chart.notes) {
                const note = {
                    direction: chartNote.direction,
                    strumTime: chartNote.time,
                    type: chartNote.sustain > 0 ? "hold" : "normal",
                    hit: false,
                    holding: false,
                    broken: false
                };

                if (note.type === "hold") {
                    note.endTime =
                        chartNote.time + chartNote.sustain;
                }

                RhythmXNotes.activeNotes.push(note);
            }

            // Load the song audio.
            this.audio = new Audio(
                `${this.server}${chart.audioUrl}`
            );

            this.audio.preload = "auto";

            this.currentSong = chart;
            this.loaded = true;

            console.log(
                `[RhythmX] Loaded ${chart.name} (${chart.difficulty})`
            );

            console.log(
                `[RhythmX] Loaded ${chart.notes.length} player notes.`
            );

            return chart;

        } catch (error) {
            console.error("[RhythmX] Chart loading failed:", error);
            throw error;
        }
    },

    // ----------------------------------------
    // START SONG
    // ----------------------------------------

    async play() {
        if (!this.loaded || !this.audio) {
            console.error("[RhythmX] No song loaded.");
            return;
        }

        this.audio.currentTime = 0;

        RhythmXConductor.start();

        try {
            await this.audio.play();
        } catch (error) {
            RhythmXConductor.pause();
            console.error("[RhythmX] Audio playback failed:", error);
        }
    },

    // ----------------------------------------
    // PAUSE SONG
    // ----------------------------------------

    pause() {
        if (!this.audio) return;

        this.audio.pause();
        RhythmXConductor.pause();
    },

    // ----------------------------------------
    // RESUME SONG
    // ----------------------------------------

    async resume() {
        if (!this.audio) return;

        try {
            await this.audio.play();
            RhythmXConductor.resume();
        } catch (error) {
            console.error("[RhythmX] Resume failed:", error);
        }
    },

    // ----------------------------------------
    // STOP SONG
    // ----------------------------------------

    stop() {
        if (this.audio) {
            this.audio.pause();
            this.audio.currentTime = 0;
        }

        RhythmXConductor.stop();
        RhythmXNotes.clear();
    },

    // ----------------------------------------
    // AUDIO SYNCHRONIZATION
    // ----------------------------------------

    sync() {
        if (!this.audio || this.audio.paused) return;

        // Audio is the timing source.
        RhythmXConductor.songPosition =
            this.audio.currentTime * 1000;

        RhythmXConductor.currentBeat = Math.floor(
            RhythmXConductor.songPosition /
            RhythmXConductor.crochet
        );

        RhythmXConductor.currentStep = Math.floor(
            RhythmXConductor.songPosition /
            RhythmXConductor.stepCrochet
        );
    }
};

window.RhythmXPyHandler = RhythmXPyHandler;
