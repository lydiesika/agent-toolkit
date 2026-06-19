#!/usr/bin/env python3
"""
transcribe.py — Audio transcription via Groq Whisper API.

Ported from agent_reach/transcribe.py.
Uses Groq's free tier Whisper large-v3 model.
Sign up for a free API key at https://console.groq.com

Usage:
  python transcribe.py <audio_file_or_url>
  python transcribe.py podcast.mp3
  python transcribe.py "https://www.xiaoyuzhoufm.com/episode/xxx"
  python transcribe.py --provider openai audio.mp3

Env vars:
  GROQ_API_KEY — your free Groq API key (required)
  OPENAI_API_KEY — OpenAI API key (optional fallback)
"""

import sys
import os
import json
import subprocess
import tempfile
import argparse
from pathlib import Path

# Fail fast: check dependencies before any work
try:
    import requests
except ImportError:
    print("Missing dependency: requests. Install with: pip install requests", file=sys.stderr)
    sys.exit(1)

# ─── Config ─────────────────────────────────────────────────────────

GROQ_API_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
GROQ_MODEL = "whisper-large-v3"
OPENAI_API_URL = "https://api.openai.com/v1/audio/transcriptions"
OPENAI_MODEL = "whisper-1"


def get_api_key(provider="groq"):
    if provider == "groq":
        return os.environ.get("GROQ_API_KEY")
    elif provider == "openai":
        return os.environ.get("OPENAI_API_KEY")
    return None


def extract_audio(url_or_path, output_dir):
    """Extract audio from a URL or video file using yt-dlp."""
    # If it's a local file and already audio, return as-is
    path = Path(url_or_path)
    if path.exists():
        if path.suffix in (".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".opus"):
            return str(path)
        # Video file — extract audio
        output = str(Path(output_dir) / f"{path.stem}.mp3")
        subprocess.run([
            "yt-dlp", "-x", "--audio-format", "mp3",
            "-o", output, "--force-overwrites",
            str(path)
        ], check=True, capture_output=True)
        return output

    # URL — use yt-dlp to download and extract audio
    output = str(Path(output_dir) / "%(id)s.mp3")
    try:
        subprocess.run([
            "yt-dlp", "-x", "--audio-format", "mp3",
            "-o", output, "--force-overwrites",
            url_or_path
        ], check=True, capture_output=True, timeout=300)
    except subprocess.TimeoutExpired:
        print("Download timed out after 5 minutes", file=sys.stderr)
        sys.exit(1)

    # Find the output file
    for f in Path(output_dir).glob("*.mp3"):
        return str(f)
    print("Failed to extract audio", file=sys.stderr)
    sys.exit(1)


def transcribe(audio_path, provider="groq"):
    """Send audio to Groq/OpenAI Whisper API."""
    api_key = get_api_key(provider)
    if not api_key:
        print(f"No {provider.upper()}_API_KEY set. Get a free key at https://console.groq.com", file=sys.stderr)
        sys.exit(1)

    url = GROQ_API_URL if provider == "groq" else OPENAI_API_URL
    model = GROQ_MODEL if provider == "groq" else OPENAI_MODEL
    headers = {"Authorization": f"Bearer {api_key}"}

    with open(audio_path, "rb") as f:
        files = {"file": (os.path.basename(audio_path), f, "audio/mpeg")}
        data = {"model": model, "response_format": "verbose_json", "timestamp_granularities[]": "segment"}

        resp = requests.post(url, headers=headers, files=files, data=data, timeout=120)
        resp.raise_for_status()
        result = resp.json()

    return result


def format_transcript(result, include_timestamps=True):
    """Format API response as readable transcript."""
    lines = []

    if "text" in result:
        # Simple response — just the full text
        lines.append(result["text"].strip())
    elif "segments" in result:
        for seg in result["segments"]:
            if include_timestamps:
                start = seg.get("start", 0)
                mins, secs = divmod(int(start), 60)
                timestamp = f"[{mins:02d}:{secs:02d}]"
                lines.append(f"{timestamp} {seg['text'].strip()}")
            else:
                lines.append(seg["text"].strip())
    else:
        lines.append(str(result))

    return "\n\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description="Transcribe audio via Groq Whisper API")
    parser.add_argument("input", help="Audio file path or URL (YouTube, podcast, etc.)")
    parser.add_argument("--provider", choices=["groq", "openai"], default="groq", help="API provider (default: groq)")
    parser.add_argument("-o", "--output", help="Output file path (default: stdout)")
    parser.add_argument("--no-timestamps", action="store_true", help="Omit timestamps from transcript")
    parser.add_argument("--language", help="Language code hint (e.g., zh, en, auto)")
    args = parser.parse_args()

    # Determine provider
    provider = args.provider
    if not get_api_key(provider):
        # Try the other provider
        other = "openai" if provider == "groq" else "groq"
        if get_api_key(other):
            print(f"[{provider} key not set, falling back to {other}]", file=sys.stderr)
            provider = other

    api_key = get_api_key(provider)
    if not api_key:
        print(f"Error: No API key found.", file=sys.stderr)
        print(f"  Set GROQ_API_KEY (free: https://console.groq.com)", file=sys.stderr)
        print(f"  or OPENAI_API_KEY", file=sys.stderr)
        sys.exit(1)

    print(f"Provider: {provider}", file=sys.stderr)

    with tempfile.TemporaryDirectory() as tmpdir:
        # Extract audio if needed
        input_path = args.input
        if not Path(input_path).exists() or Path(input_path).suffix not in (
            ".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".opus"
        ):
            print(f"Extracting audio from: {input_path}", file=sys.stderr)
            input_path = extract_audio(input_path, tmpdir)

        file_size = Path(input_path).stat().st_size
        print(f"Audio: {input_path} ({file_size / 1024 / 1024:.1f} MB)", file=sys.stderr)

        # Transcribe
        print("Transcribing...", file=sys.stderr)
        result = transcribe(input_path, provider)

        # Format
        text = format_transcript(result, include_timestamps=not args.no_timestamps)

        # Output
        if args.output:
            with open(args.output, "w", encoding="utf-8") as f:
                f.write(text)
            print(f"Saved to: {args.output}", file=sys.stderr)
        else:
            print(text)


if __name__ == "__main__":
    main()
