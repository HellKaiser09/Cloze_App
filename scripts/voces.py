"""
Genera los audios del listening y de los diálogos con voces británicas (Kokoro, gratis y sin internet
una vez descargado el modelo). Solo graba las líneas que faltan, así que correrlo otra vez es rápido.

Uso (desde la carpeta del proyecto):
    pip install -r scripts/requirements-voces.txt
    npm run voces

La primera vez descarga el modelo (~350 MB) en scripts/.modelo/ (no se sube a git).
Los audios quedan en public/audio/ y la lista en public/audio/manifest.json.
"""
import json
import pathlib
import sys
import urllib.request

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL_DIR = ROOT / "scripts" / ".modelo"
OUT = ROOT / "public" / "audio"
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]
SPEED = 1.0          # velocidad natural; la app permite bajarla al reproducir
COMPRESSION = 0.75   # MP3 VBR: buena calidad para voz y archivos chicos


def download():
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    for f in FILES:
        dest = MODEL_DIR / f
        if not dest.exists():
            print(f"Descargando {f}…")
            urllib.request.urlretrieve(BASE + f, dest)


def main():
    clips = json.loads((ROOT / "scripts" / "clips.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [c for c in clips if not (OUT / f"{c['id']}.mp3").exists()]
    print(f"{len(clips)} líneas en total, {len(todo)} por grabar.")
    if todo:
        download()
        tts = Kokoro(str(MODEL_DIR / FILES[0]), str(MODEL_DIR / FILES[1]))
        for n, c in enumerate(todo, 1):
            audio, sr = tts.create(c["text"], voice=c["voice"], speed=SPEED, lang="en-gb")
            sf.write(OUT / f"{c['id']}.mp3", audio, sr, format="MP3",
                     compression_level=COMPRESSION, bitrate_mode="VARIABLE")
            print(f"  [{n}/{len(todo)}] {c['voice']}: {c['text'][:60]}")

    ids = {c["id"] for c in clips}
    stale = sorted(p.name for p in OUT.glob("*.mp3") if p.stem not in ids)
    if stale:
        print(f"{len(stale)} audios ya no se usan (puedes borrarlos): {', '.join(stale[:10])}…")
    ready = sorted(c["id"] for c in clips if (OUT / f"{c['id']}.mp3").exists())
    (OUT / "manifest.json").write_text(json.dumps({"v": 1, "clips": ready}), encoding="utf-8")
    print(f"Listo: {len(ready)} audios en public/audio/")


if __name__ == "__main__":
    sys.exit(main())
