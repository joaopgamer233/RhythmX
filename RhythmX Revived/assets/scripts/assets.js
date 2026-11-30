
const RhythmXAssets = {
    receptors: {},
    pressedReceptors: {},

    loaded: false,

    async loadReceptors() {
        const names = ["LEFT", "DOWN", "UP", "RIGHT"];

        const promises = names.flatMap(name => {
            return [
                this.loadImage(name, `${name}.png`),
                this.loadImage(name, `${name}_PRS.png`, true)
            ];
        });

        await Promise.all(promises);

        this.loaded = true;

        console.log("[RhythmX] All receptors loaded.");
    },

    loadImage(name, filename, pressed = false) {
        return new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = () => {
                if (pressed) {
                    this.pressedReceptors[name] = image;
                } else {
                    this.receptors[name] = image;
                }

                console.log(`[RhythmX] Loaded ${filename}`);

                resolve(image);
            };

            image.onerror = () => {
                reject(new Error(`Failed to load ${filename}`));
            };

            image.src = `assets/images/ingame/${filename}`;
        });
    }
};

window.RhythmXAssets = RhythmXAssets;
