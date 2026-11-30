
const RhythmXInput = {

    // ==========================================
    // INPUT STATE
    // ==========================================

    pressed: {
        LEFT: false,
        DOWN: false,
        UP: false,
        RIGHT: false
    },

    // ==========================================
    // KEY MAPPING
    // ==========================================

    keyMap: {
        KeyD: "LEFT",
        KeyF: "DOWN",
        KeyJ: "UP",
        KeyK: "RIGHT"
    },

    // ==========================================
    // INITIALIZE
    // ==========================================

    init() {
        window.addEventListener("keydown", event => {
            this.handleKeyDown(event);
        });

        window.addEventListener("keyup", event => {
            this.handleKeyUp(event);
        });

        window.addEventListener("blur", () => {
            this.releaseAll();
        });

        console.log("[RhythmX] Input initialized.");
    },

    // ==========================================
    // KEY DOWN
    // ==========================================

    handleKeyDown(event) {
        const direction = this.keyMap[event.code];

        if (!direction) return;

        event.preventDefault();

        if (this.pressed[direction]) return;

        this.pressed[direction] = true;

        if (window.RhythmXNotes) {
            RhythmXNotes.keyDown(direction);
        }

        this.update();
    },

    // ==========================================
    // KEY UP
    // ==========================================

    handleKeyUp(event) {
        const direction = this.keyMap[event.code];

        if (!direction) return;

        event.preventDefault();

        if (!this.pressed[direction]) return;

        this.pressed[direction] = false;

        if (window.RhythmXNotes) {
            RhythmXNotes.keyUp(direction);
        }

        this.update();
    },

    // ==========================================
    // RELEASE ALL KEYS
    // ==========================================

    releaseAll() {
        for (const direction in this.pressed) {
            if (this.pressed[direction]) {
                this.pressed[direction] = false;

                if (window.RhythmXNotes) {
                    RhythmXNotes.keyUp(direction);
                }
            }
        }

        this.update();
    },

    // ==========================================
    // UPDATE RECEPTORS
    // ==========================================

    update() {
        window.dispatchEvent(
            new Event("rhythmx-input")
        );
    }
};

window.RhythmXInput = RhythmXInput;

RhythmXInput.init();
