
const RhythmXGame = {
    canvas: null,
    ctx: null,

    width: 0,
    height: 0,

    background: "#101014",

    receptorSize: 64,
    receptorSpacing: 20,
    receptorBottomOffset: 40,

    lastFrameTime: 0,
    running: false,

    testNotesCreated: false,

    init() {
        this.canvas = document.getElementById("game");
        this.ctx = this.canvas.getContext("2d");

        window.addEventListener("resize", () => {
            this.resize();
        });

        this.resize();
        this.loadAssets();
    },

    async loadAssets() {
        try {
            await RhythmXAssets.loadReceptors();
            await RhythmXNotes.load();

            this.start();
        } catch (error) {
            console.error("[RhythmX] Asset loading failed:", error);
        }
    },

    start() {
        if (this.running) return;

        this.running = true;

        this.createTestNotes();

        requestAnimationFrame(timestamp => {
            this.gameLoop(timestamp);
        });
    },

    createTestNotes() {
        if (this.testNotesCreated) return;

        this.testNotesCreated = true;

        RhythmXNotes.createNote("LEFT", -100);
        RhythmXNotes.createNote("DOWN", -300);
        RhythmXNotes.createNote("UP", -500);
        RhythmXNotes.createNote("RIGHT", -700);

        RhythmXNotes.createHold("LEFT", 250, -1000);
    },

    gameLoop(timestamp) {
        if (!this.running) return;

        const deltaTime = this.lastFrameTime
            ? Math.min((timestamp - this.lastFrameTime) / 1000, 0.05)
            : 0;

        this.lastFrameTime = timestamp;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(time => this.gameLoop(time));
    },

    update(deltaTime) {
        RhythmXNotes.update(deltaTime);
    },

    resize() {
        const dpr = window.devicePixelRatio || 1;

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = Math.round(this.width * dpr);
        this.canvas.height = Math.round(this.height * dpr);

        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    render() {
        this.ctx.fillStyle = this.background;

        this.ctx.fillRect(0, 0, this.width, this.height);

        if (!RhythmXAssets.loaded) return;

        this.drawReceptors();

        if (RhythmXNotes.loaded) {
            RhythmXNotes.draw(
                this.ctx,
                this.width,
                this.height
            );
        }
    },

    drawReceptors() {
        const names = ["LEFT", "DOWN", "UP", "RIGHT"];

        const totalWidth =
            this.receptorSize * 4 +
            this.receptorSpacing * 3;

        const startX = (this.width - totalWidth) / 2;

        const y =
            this.height -
            this.receptorSize -
            this.receptorBottomOffset;

        names.forEach((name, index) => {
            const isPressed = RhythmXInput.pressed[name];

            const image = isPressed
                ? RhythmXAssets.pressedReceptors[name]
                : RhythmXAssets.receptors[name];

            if (!image) return;

            const x = startX + index * (
                this.receptorSize + this.receptorSpacing
            );

            this.ctx.drawImage(
                image,
                x,
                y,
                this.receptorSize,
                this.receptorSize
            );
        });
    }
};

window.addEventListener("load", () => {
    RhythmXGame.init();
});
