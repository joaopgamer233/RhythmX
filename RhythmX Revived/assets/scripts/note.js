
const RhythmXNotes = {
    notes: {},
    holds: {
        TRAIL: null,
        TAIL: null
    },

    directions: ["LEFT", "DOWN", "UP", "RIGHT"],
    activeNotes: [],

    loaded: false,

    scrollSpeed: 300,
    noteSize: 64,
    laneGap: 24,
    hitWindow: 100,

    receptorY: 0,
    receptorBottomOffset: 40,

    // ----------------------------------------
    // LOAD NOTE IMAGES
    // ----------------------------------------

    loadImage(filename) {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => resolve(image);
            image.onerror = () => {
                reject(new Error("Failed to load image: " + filename));
            };

            image.src = "assets/images/ingame/" + filename;
        });
    },

    async load() {
        try {
            const directions = this.directions;

            for (const direction of directions) {
                this.notes[direction] = await this.loadImage(
                    direction + "_NOTE.png"
                );
            }

            this.holds.TRAIL = await this.loadImage("HOLD_TRAIL.png");
            this.holds.TAIL = await this.loadImage("HOLD_TAIL.png");

            this.loaded = true;

            console.log("[RhythmX] Note images loaded.");

        } catch (error) {
            console.error("[RhythmX] Note loading failed:", error);
        }
    },

    // ----------------------------------------
    // CREATE NORMAL NOTES
    // ----------------------------------------

    createNote(direction, beat) {
        if (!this.directions.includes(direction)) return;

        const strumTime = RhythmXConductor.beatToMilliseconds(beat);

        const note = {
            direction,
            strumTime,
            type: "normal",
            hit: false
        };

        this.activeNotes.push(note);

        return note;
    },

    // ----------------------------------------
    // CREATE HOLD NOTES
    // ----------------------------------------

    createHold(direction, beat, durationBeats) {
        if (!this.directions.includes(direction)) return;
        if (durationBeats <= 0) return;

        const strumTime =
            RhythmXConductor.beatToMilliseconds(beat);

        const duration =
            RhythmXConductor.beatToMilliseconds(durationBeats);

        const note = {
            direction,
            strumTime,
            endTime: strumTime + duration,

            type: "hold",

            hit: false,
            holding: false,
            broken: false
        };

        this.activeNotes.push(note);

        return note;
    },

    // ----------------------------------------
    // POSITION CALCULATIONS
    // ----------------------------------------

    getNoteY(strumTime) {
        const songPosition = RhythmXConductor.songPosition;

        const timeUntilHit = strumTime - songPosition;

        return this.receptorY -
            (timeUntilHit / 1000) * this.scrollSpeed;
    },

    getLaneX(direction, canvasWidth) {
        const laneWidth = this.noteSize;
        const spacing = laneWidth + this.laneGap;

        const totalWidth = spacing * 4 - this.laneGap;

        const startX = (canvasWidth - totalWidth) / 2;

        const laneIndex = this.directions.indexOf(direction);

        return startX + laneIndex * spacing;
    },

    // ----------------------------------------
    // INPUT: KEY DOWN
    // ----------------------------------------

    keyDown(direction) {
        const songPosition = RhythmXConductor.songPosition;

        let closestNote = null;
        let closestDifference = Infinity;

        for (const note of this.activeNotes) {
            if (note.direction !== direction) continue;
            if (note.hit) continue;

            const difference = Math.abs(
                note.strumTime - songPosition
            );

            if (difference <= this.hitWindow &&
                difference < closestDifference) {

                closestDifference = difference;
                closestNote = note;
            }
        }

        if (!closestNote) return;

        closestNote.hit = true;

        if (closestNote.type === "hold") {
            closestNote.holding = true;
        } else {
            this.removeNote(closestNote);
        }
    },

    // ----------------------------------------
    // INPUT: KEY UP
    // ----------------------------------------

    keyUp(direction) {
        for (const note of this.activeNotes) {
            if (note.direction !== direction) continue;
            if (note.type !== "hold") continue;
            if (!note.hit || !note.holding) continue;

            note.holding = false;
            note.broken = true;
        }
    },

    // ----------------------------------------
    // UPDATE NOTES
    // ----------------------------------------

    update() {
        const songPosition = RhythmXConductor.songPosition;

        for (const note of [...this.activeNotes]) {

            // Remove missed normal notes.
            if (
                note.type === "normal" &&
                !note.hit &&
                songPosition > note.strumTime + this.hitWindow
            ) {
                this.removeNote(note);
                continue;
            }

            // Remove missed hold heads.
            if (
                note.type === "hold" &&
                !note.hit &&
                songPosition > note.strumTime + this.hitWindow
            ) {
                this.removeNote(note);
                continue;
            }

            // Remove completed holds.
            if (
                note.type === "hold" &&
                songPosition >= note.endTime
            ) {
                this.removeNote(note);
            }
        }
    },

    removeNote(note) {
        const index = this.activeNotes.indexOf(note);

        if (index !== -1) {
            this.activeNotes.splice(index, 1);
        }
    },

    // ----------------------------------------
    // DRAW ALL NOTES
    // ----------------------------------------

    draw(ctx, canvasWidth, canvasHeight) {
        if (!this.loaded) return;

        for (const note of this.activeNotes) {
            const x = this.getLaneX(note.direction, canvasWidth);

            if (note.type === "normal") {
                this.drawNormalNote(ctx, x, note);
            }

            if (note.type === "hold") {
                this.drawHoldNote(ctx, x, note);
            }
        }
    },

    // ----------------------------------------
    // DRAW NORMAL NOTE
    // ----------------------------------------

    drawNormalNote(ctx, x, note) {
        const image = this.notes[note.direction];

        if (!image) return;

        const y = this.getNoteY(note.strumTime);

        ctx.drawImage(
            image,
            x,
            y,
            this.noteSize,
            this.noteSize
        );
    },

    // ----------------------------------------
    // DRAW HOLD NOTE
    // ----------------------------------------

    drawHoldNote(ctx, x, note) {
        const size = this.noteSize;

        const headY = this.getNoteY(note.strumTime);
        const tailY = this.getNoteY(note.endTime);

        if (!note.hit) {
            // Before hitting:
            // TAIL -> TRAIL -> HEAD

            this.drawHoldTail(ctx, x, tailY);

            this.drawHoldTrail(
                ctx,
                x,
                tailY + size,
                headY
            );

            this.drawHoldHead(
                ctx,
                x,
                headY,
                note.direction
            );

        } else {
            // After hitting:
            // The head disappears.
            // The trail gets consumed as the hold progresses.

            this.drawHoldTail(ctx, x, tailY);

            this.drawHoldTrail(
                ctx,
                x,
                tailY + size,
                this.receptorY
            );
        }
    },

    // ----------------------------------------
    // DRAW HOLD HEAD
    // ----------------------------------------

    drawHoldHead(ctx, x, y, direction) {
        const image = this.notes[direction];

        if (!image) return;

        ctx.drawImage(
            image,
            x,
            y,
            this.noteSize,
            this.noteSize
        );
    },

    // ----------------------------------------
    // DRAW REPEATED HOLD TRAIL
    // ----------------------------------------

    drawHoldTrail(ctx, x, startY, endY) {
        const image = this.holds.TRAIL;

        if (!image || !image.complete || !image.naturalWidth) {
            return;
        }

        const tileWidth = this.noteSize;

        const tileHeight =
            image.naturalHeight *
            (tileWidth / image.naturalWidth);

        if (tileHeight <= 0) return;

        const totalHeight = endY - startY;

        if (totalHeight <= 0) return;

        let currentY = startY;

        while (currentY < endY) {
            const remainingHeight = endY - currentY;

            const drawHeight = Math.min(
                tileHeight,
                remainingHeight
            );

            ctx.save();

            // Clip the tile if it extends beyond the hold area.
            ctx.beginPath();

            ctx.rect(
                x,
                currentY,
                tileWidth,
                drawHeight
            );

            ctx.clip();

            // Draw a separate copy of the original image.
            ctx.drawImage(
                image,
                x,
                currentY,
                tileWidth,
                tileHeight
            );

            ctx.restore();

            currentY += tileHeight;
        }
    },

    // ----------------------------------------
    // DRAW HOLD TAIL
    // ----------------------------------------

    drawHoldTail(ctx, x, y) {
        const image = this.holds.TAIL;

        if (!image) return;

        ctx.drawImage(
            image,
            x,
            y,
            this.noteSize,
            this.noteSize
        );
    },

    // ----------------------------------------
    // CLEAR ALL NOTES
    // ----------------------------------------

    clear() {
        this.activeNotes.length = 0;
    }
};

window.RhythmXNotes = RhythmXNotes;
