import argparse
import asyncio
from contextlib import contextmanager
from dataclasses import dataclass, replace
from decimal import Decimal
from hashlib import sha256
from html import escape
from math import ceil
import os
from pathlib import Path
import re
from shutil import copyfile, which
import subprocess
from tempfile import TemporaryDirectory, gettempdir

import edge_tts


ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "guion.txt"
ASSETS = ROOT / "public" / "assets"
REMOTION_ROOT = ROOT / "src" / "Root.tsx"
VOICE = "es-PE-AlexNeural"
RATE = "+14%"
FPS = 30


@dataclass(frozen=True)
class Cue:
    text: str
    start_ms: int
    end_ms: int


@dataclass(frozen=True)
class Subtitle:
    words: tuple[Cue, ...]
    start_ms: int
    end_ms: int


@contextmanager
def generation_lock():
    project_id = sha256(os.fsencode(ROOT)).hexdigest()[:16]
    path = Path(gettempdir()) / f"wilo-voz-{project_id}.lock"
    with path.open("a+b") as lock:
        try:
            if os.name == "nt":
                import msvcrt

                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(lock.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as error:
            raise RuntimeError("Ya hay una generación de voz en curso.") from error
        yield


async def synthesize(text: str, output: Path) -> list[Cue]:
    communication = edge_tts.Communicate(
        text, voice=VOICE, rate=RATE, boundary="WordBoundary"
    )
    words = []
    with output.open("wb") as audio:
        async for chunk in communication.stream():
            if chunk["type"] == "audio":
                audio.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"]
                end = start + chunk["duration"]
                words.append(Cue(chunk["text"], start // 10_000, (end + 9999) // 10_000))
    if not words or not output.stat().st_size:
        raise RuntimeError("Edge TTS no devolvió audio y marcas de tiempo completos.")
    return words


def restore_punctuation(text: str, words: list[Cue]) -> list[Cue]:
    starts = []
    cursor = 0
    for word in words:
        match = re.search(re.escape(word.text), text[cursor:], re.IGNORECASE)
        if match is None:
            # Algunas abreviaturas son normalizadas por el sintetizador.
            return words
        start = cursor + match.start()
        while start > cursor and text[start - 1] in '¿¡([«“"':
            start -= 1
        starts.append(start)
        cursor += match.end()
    return [
        replace(word, text=text[start:end].strip())
        for word, start, end in zip(words, [0, *starts[1:]], [*starts[1:], len(text)])
    ]


def subtitle_cues(words: list[Cue]) -> list[Subtitle]:
    cues = []
    group = []

    def emit():
        cues.append(Subtitle(tuple(group), group[0].start_ms, group[-1].end_ms))
        group.clear()

    for word in words:
        last = word.text.rstrip('”»")')
        ends_sentence = last.endswith((".", "!", "?"))
        if group:
            length = sum(len(item.text) for item in group) + len(group) + len(word.text)
            gap = word.start_ms - group[-1].end_ms
            limit = 48 if ends_sentence else 40
            if length > limit or gap >= 550:
                emit()
        group.append(word)
        if ends_sentence or (len(group) >= 3 and last.endswith((",", ";", ":"))):
            emit()

    if group:
        emit()

    for index, cue in enumerate(cues[:-1]):
        cues[index] = replace(cue, end_ms=min(cue.end_ms, cues[index + 1].start_ms))
    if any(cue.end_ms <= cue.start_ms for cue in cues):
        raise RuntimeError("Edge TTS devolvió una marca de tiempo inválida.")
    return cues


def vtt_time(milliseconds: int) -> str:
    seconds, remainder = divmod(milliseconds, 1000)
    minutes, second = divmod(seconds, 60)
    hour, minute = divmod(minutes, 60)
    return f"{hour:02}:{minute:02}:{second:02}.{remainder:03}"


def vtt_block(cue: Subtitle) -> str:
    pieces = []
    previous = cue.start_ms
    for word in cue.words:
        text = escape(word.text, quote=False)
        if previous < word.start_ms < cue.end_ms:
            text = f"<{vtt_time(word.start_ms)}>{text}"
            previous = word.start_ms
        pieces.append(text)
    return (
        f"{vtt_time(cue.start_ms)} --> {vtt_time(cue.end_ms)}\n"
        + " ".join(pieces)
    )


def audio_seconds(ffprobe: str, file: Path) -> Decimal:
    result = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of",
         "default=noprint_wrappers=1:nokey=1", str(file)],
        check=True,
        capture_output=True,
        text=True,
    )
    duration = Decimal(result.stdout.strip())
    if not duration.is_finite() or duration <= 0:
        raise RuntimeError("No se pudo medir la duración del MP3.")
    return duration


def update_root(frames: int, revision: str) -> str:
    source = REMOTION_ROOT.read_text(encoding="utf-8")
    source, durations = re.subn(
        r"durationInFrames=\{\d+\}", f"durationInFrames={{{frames}}}", source
    )
    source, revisions = re.subn(
        r'const narrationRevision = "[a-z0-9]+";',
        f'const narrationRevision = "{revision}";',
        source,
    )
    if durations != 1 or revisions != 1:
        raise RuntimeError("src/Root.tsx debe tener una duración literal y narrationRevision.")
    return source


def publish(files: list[tuple[Path, Path]], staging: Path):
    backups = {}
    for index, (_, destination) in enumerate(files):
        if destination.exists():
            backup = staging / f"backup-{index}"
            copyfile(destination, backup)
            backups[destination] = backup

    changed = []
    try:
        for source, destination in files:
            source.replace(destination)
            changed.append(destination)
    except OSError:
        for destination in reversed(changed):
            if destination in backups:
                backups[destination].replace(destination)
            else:
                destination.unlink()
        raise


def main():
    parser = argparse.ArgumentParser(description="Genera la voz y el VTT de Wilo Studio.")
    parser.add_argument("texto", nargs="*", help="Guion opcional. Si se omite, se lee guion.txt.")
    args = parser.parse_args()
    try:
        print(f"Generando voz con {VOICE} ({RATE})...", flush=True)
        ffprobe = which("ffprobe")
        if ffprobe is None:
            raise RuntimeError("Hace falta ffprobe (FFmpeg) en PATH para medir el MP3.")

        with generation_lock(), TemporaryDirectory(prefix=".wilo-voz-", dir=ROOT) as temp:
            raw_text = " ".join(args.texto) if args.texto else SCRIPT.read_text(encoding="utf-8-sig")
            text = " ".join(raw_text.split())
            if not text:
                raise ValueError("El guion está vacío.")

            staging = Path(temp)
            audio = staging / "voz.mp3"
            words = asyncio.run(synthesize(text, audio))
            cues = subtitle_cues(restore_punctuation(text, words))
            duration = audio_seconds(ffprobe, audio)
            if cues[-1].end_ms > duration * 1000:
                raise RuntimeError("Los subtítulos terminan después del MP3.")
            frames = ceil((duration + 1) * FPS)

            vtt = staging / "subtitulos.vtt"
            blocks = [vtt_block(cue) for cue in cues]
            vtt.write_text("WEBVTT\n\n" + "\n\n".join(blocks) + "\n", encoding="utf-8")
            revision = sha256(audio.read_bytes() + vtt.read_bytes()).hexdigest()[:16]
            root = staging / "Root.tsx"
            root.write_text(update_root(frames, revision), encoding="utf-8")
            files = [(audio, ASSETS / audio.name), (vtt, ASSETS / vtt.name)]
            if args.texto:
                script = staging / "guion.txt"
                script.write_text(text + "\n", encoding="utf-8")
                files.append((script, SCRIPT))
            files.append((root, REMOTION_ROOT))

            ASSETS.mkdir(parents=True, exist_ok=True)
            publish(files, staging)

        print(f"MP3: {duration:.3f} s. VTT: {len(cues)} cues; fin en {vtt_time(cues[-1].end_ms)}.")
        print(f"Remotion: {frames} frames a {FPS} fps, incluido 1 s adicional.")
    except Exception as error:
        parser.exit(1, f"Error al generar la voz: {error}\n")


if __name__ == "__main__":
    main()
