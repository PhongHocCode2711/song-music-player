"""Render the six original instrumental loops bundled with Sóng.

Run with Python 3.10+, NumPy and FFmpeg. All sounds are synthesized here.
"""

from dataclasses import dataclass
from pathlib import Path
import os
import subprocess

import numpy as np

RATE = 32000
OUTPUT = Path(__file__).resolve().parents[1] / "assets"


@dataclass(frozen=True)
class Song:
    name: str
    tempo: int
    root: int
    progression: tuple[int, ...]
    melody: tuple[int | None, ...]
    beat: str
    brightness: float


# Diatonic scale degrees. Positions 7 and up continue into the next octave.
SCALE = (0, 2, 4, 5, 7, 9, 11)
SONGS = [
    Song("coast", 86, 48, (3, 2, 5, 4), (9, None, 8, 7, 4, None, 5, 7), "swing", 0.47),
    Song("mist", 68, 50, (5, 3, 0, 2), (7, None, 4, None, 5, 8, None, 9), "air", 0.21),
    Song("rain", 96, 45, (1, 2, 5, 5), (5, 7, None, 4, None, 2, 4, 5), "garage", 0.63),
    Song("vinyl", 78, 51, (0, 5, 1, 4), (4, None, 6, 7, 9, None, 6, None), "swing", 0.35),
    Song("moon", 72, 47, (3, 5, 2, 0), (9, None, 11, 12, None, 9, 7, None), "air", 0.32),
    Song("boat", 106, 48, (0, 1, 3, 4), (7, 4, None, 5, 7, 8, 9, None), "garage", 0.75),
]


def synthesize(song: Song) -> np.ndarray:
    beat = 60 / song.tempo
    length = 20 * 4 * beat
    rng = np.random.default_rng(song.tempo)
    stereo = np.zeros((round(length * RATE), 2), dtype=np.float32)

    def note(degree, octave=0):
        octaves, step = divmod(degree, 7)
        midi = song.root + SCALE[step] + 12 * (octave + octaves)
        return 440 * 2 ** ((midi - 69) / 12)

    def mix(start, signal, gain, pan=0):
        left = round(RATE * start)
        count = min(len(signal), len(stereo) - left)
        if count <= 0:
            return
        gains = gain * np.sqrt([1 - pan, 1 + pan])
        stereo[left:left + count] += signal[:count, None] * gains

    def keys(start, frequency, duration, gain, pan, color):
        time = np.arange(int(RATE * duration)) / RATE
        phase = 2 * np.pi * frequency * time
        envelope = (1 - np.exp(-time * 110)) * np.exp(-time * 2.3 / duration)
        envelope *= np.minimum(1, (duration - time) * 9)
        voice = np.sin(phase + color * np.exp(-time * 5) * np.sin(phase * 2))
        voice += 0.23 * np.sin(phase * 1.002)
        voice += 0.14 * np.sin(phase * 2) * np.exp(-time * 1.4)
        mix(start, voice * envelope, gain, pan)

    def drum(start, kind, velocity):
        time = np.arange(round(0.4 * RATE)) / RATE
        noise = rng.normal(size=len(time))
        if kind == "kick":
            signal = np.sin(2 * np.pi * (51 * time + 2.1 * (1 - np.exp(-time * 42))))
            signal *= np.exp(-time * 13) * (1 - np.exp(-time * 800))
        elif kind == "rim":
            signal = (np.sin(time * 2 * np.pi * 194) + noise * 0.43) * np.exp(-time * 33)
        else:
            signal = np.diff(noise, prepend=0) * np.exp(-time * 85)
        mix(start, signal, velocity, 0.28 if kind == "hat" else 0)

    for bar in range(20):
        start = bar * 4 * beat
        root = song.progression[bar % 4]
        for i, offset in enumerate((0, 4, 6, 9)):
            keys(start + i * 0.018, note(root + offset), 5 * beat,
                 0.11 - i * 0.009, (i - 1.5) * 0.25, song.brightness / 2)
        keys(start, note(root, -2 if root > 3 else -1), 3.9 * beat, 0.2, 0, 0.15)
        if 0 < bar < 19:
            motif = song.melody if bar % 4 != 3 else song.melody[::-1]
            for step, degree in enumerate(motif):
                if degree is None or (bar in (7, 15) and step > 2):
                    continue
                if bar % 2 and step < 3:
                    continue
                if 8 <= bar < 12:
                    degree += 2
                swing = 0.075 if step % 2 and song.beat == "swing" else 0
                at = start + (0.5 * step + swing) * beat
                if degree % 7 == 6 and root == 3:
                    degree += 1
                keys(at, note(degree, 1), beat * 1.75,
                     rng.uniform(0.065, 0.103), rng.uniform(-0.35, 0.35), song.brightness)
        if song.beat == "air" or bar < 2 or bar >= 18:
            continue
        kicks = (0, 1.75, 2.5) if song.beat == "garage" else (0, 2.5)
        for offset in kicks:
            drum(start + offset * beat, "kick", 0.38)
        for offset in (1, 3):
            drum(start + offset * beat + 0.016, "rim", 0.115)
        for step in range(8):
            at = start + (0.5 * step + 0.045 * (step % 2)) * beat
            drum(at, "hat", 0.019 if step % 2 else 0.009)

    for seconds, gain in ((beat * 0.75, 0.15), (0.057, 0.08), (0.119, 0.07)):
        delay = round(seconds * RATE)
        stereo[delay:] += stereo[:-delay, ::-1] * gain
    fade = int(RATE * beat * 5)
    stereo[-fade:] *= np.linspace(1, 0, fade)[:, None]
    stereo[:900] *= np.linspace(0, 1, 900)[:, None]
    return np.tanh(stereo * 1.5) * 0.88


if __name__ == "__main__":
    for track in SONGS:
        audio = synthesize(track)
        subprocess.run(
            [os.getenv("FFMPEG", "ffmpeg"), "-v", "error", "-y",
             "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "pipe:0",
             "-b:a", "112k", str(OUTPUT / f"{track.name}.mp3")],
            check=True, input=audio.astype("<f4").tobytes()
        )
        print(track.name, round(len(audio) / RATE, 2), flush=True)
