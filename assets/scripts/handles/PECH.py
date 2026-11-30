
import json
import re
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


# ----------------------------------------
# PATHS AND CONFIGURATION
# ----------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[3]
SONGS_DIR = PROJECT_ROOT / "songs"

HOST = "127.0.0.1"
PORT = 8000

DIRECTIONS = ["LEFT", "DOWN", "UP", "RIGHT"]


# ----------------------------------------
# SONG DISCOVERY
# ----------------------------------------

def find_songs():
    songs = []

    if not SONGS_DIR.exists():
        return songs

    for folder in SONGS_DIR.iterdir():
        if not folder.is_dir():
            continue

        song_name = folder.name
        audio_file = folder / "song.ogg"

        if not audio_file.is_file():
            continue

        difficulties = []

        for chart_file in folder.glob("*.json"):
            match = re.fullmatch(
                re.escape(song_name) + r"-(.+)\.json",
                chart_file.name,
                re.IGNORECASE
            )

            if match:
                difficulties.append(match.group(1))

        songs.append({
            "name": song_name,
            "difficulties": sorted(difficulties),
            "audioUrl": f"/songs/{song_name}/song.ogg"
        })

    return songs


# ----------------------------------------
# LOAD PSYCH ENGINE CHART
# ----------------------------------------

def load_chart(song_name, difficulty):
    if not song_name or not difficulty:
        raise ValueError("Song name and difficulty are required.")

    # Prevent directory traversal.
    if (
        Path(song_name).name != song_name
        or Path(difficulty).name != difficulty
        or song_name in (".", "..")
        or difficulty in (".", "..")
    ):
        raise ValueError("Invalid song name or difficulty.")

    song_folder = SONGS_DIR / song_name

    audio_file = song_folder / "song.ogg"
    chart_file = song_folder / f"{song_name}-{difficulty}.json"

    if not audio_file.is_file():
        raise FileNotFoundError("song.ogg was not found.")

    if not chart_file.is_file():
        raise FileNotFoundError("Chart difficulty was not found.")

    with chart_file.open("r", encoding="utf-8-sig") as file:
        chart_data = json.load(file)

    song_data = chart_data.get("song", chart_data)

    sections = song_data.get("notes", [])

    bpm = song_data.get("bpm", 120)

    if not isinstance(bpm, (int, float)) or bpm <= 0:
        bpm = 120

    notes = []

    for section in sections:
        must_hit = bool(section.get("mustHitSection", False))

        for raw_note in section.get("sectionNotes", []):
            if not isinstance(raw_note, list) or len(raw_note) < 2:
                continue

            try:
                strum_time = float(raw_note[0])
                note_data = int(raw_note[1])

                sustain_length = (
                    float(raw_note[2])
                    if len(raw_note) > 2
                    else 0
                )

            except (TypeError, ValueError):
                continue

            if not 0 <= note_data <= 7:
                continue

            # Psych Engine uses noteData 0-7.
            # Values 4-7 represent the opposite side
            # of the section's mustHitSection setting.
            player_note = must_hit

            if note_data > 3:
                player_note = not must_hit

            if not player_note:
                continue

            lane = note_data % 4

            if strum_time < 0:
                continue

            notes.append({
                "direction": DIRECTIONS[lane],
                "time": strum_time,
                "sustain": max(0, sustain_length)
            })

    notes.sort(key=lambda note: note["time"])

    return {
        "name": song_name,
        "difficulty": difficulty,
        "bpm": bpm,
        "audioUrl": f"/songs/{song_name}/song.ogg",
        "notes": notes
    }


# ----------------------------------------
# HTTP SERVER
# ----------------------------------------

class RhythmXHandler(SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(
            *args,
            directory=str(PROJECT_ROOT),
            **kwargs
        )

    def send_json(self, data, status=200):
        body = json.dumps(data).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()

        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)

        if parsed.path == "/api/songs":
            self.send_json({
                "success": True,
                "songs": find_songs()
            })
            return

        if parsed.path == "/api/chart":
            song_name = params.get("song", [""])[0]
            difficulty = params.get("difficulty", [""])[0]

            try:
                chart = load_chart(song_name, difficulty)

                self.send_json({
                    "success": True,
                    "chart": chart
                })

            except FileNotFoundError as error:
                self.send_json({
                    "success": False,
                    "error": str(error)
                }, 404)

            except (ValueError, json.JSONDecodeError) as error:
                self.send_json({
                    "success": False,
                    "error": str(error)
                }, 400)

            except Exception as error:
                self.send_json({
                    "success": False,
                    "error": str(error)
                }, 500)

            return

        super().do_GET()


# ----------------------------------------
# START
# ----------------------------------------

def main():
    if not SONGS_DIR.exists():
        SONGS_DIR.mkdir(parents=True)

    server = ThreadingHTTPServer(
        (HOST, PORT),
        RhythmXHandler
    )

    print("--------------------------------")
    print("       RHYTHMX - PECH")
    print("--------------------------------")
    print(f"Songs folder: {SONGS_DIR}")
    print(f"Server: http://{HOST}:{PORT}")
    print("--------------------------------")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[PECH] Shutting down...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
