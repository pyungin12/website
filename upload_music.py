#!/usr/bin/env python3
"""Upload a zip of music to the Cloudflare R2 bucket for pyungin.com.

How to run:
    python3 upload_music.py

The script asks for the zip file, reads the music inside it, and sends each
track to R2. It does NOT unpack the zip to disk, so you do not need free disk
space for the music. It needs only a normal internet connection.

Sign in with your Cloudflare key. Set these two environment variables first,
or type the values when the script asks:

    export CLOUDFLARE_EMAIL="big38yungin@gmail.com"
    export CLOUDFLARE_API_KEY="your-cloudflare-global-api-key"

Run it again after a network error. Files already in the bucket with the same
size are skipped, so the upload continues where it stopped.
"""

import getpass
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

ACCOUNT_ID = "69205dfccb380b2093802c4ba57c3ebb"
BUCKET = "music-catalogue"
DEFAULT_EMAIL = "big38yungin@gmail.com"
API = "https://api.cloudflare.com/client/v4"

AUDIO_TYPES = {
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".aac": "audio/aac",
    ".wav": "audio/wav",
    ".flac": "audio/flac",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".opus": "audio/opus",
    ".aif": "audio/aiff",
    ".aiff": "audio/aiff",
}

IGNORE_PARTS = {"__MACOSX", ".DS_Store", "Thumbs.db", ".git"}


def log(msg):
    print(msg, flush=True)


def human(n):
    for unit in ("B", "KB", "MB", "GB"):
        if n < 1024 or unit == "GB":
            return ("%d %s" % (n, unit)) if unit == "B" else ("%.1f %s" % (n, unit))
        n /= 1024.0


def pick_zip():
    """Open a file picker. Fall back to a typed path if Tk is not available."""
    try:
        import tkinter as tk
        from tkinter import filedialog

        root = tk.Tk()
        root.withdraw()
        root.update()
        path = filedialog.askopenfilename(
            title="Select the zip file with your music",
            filetypes=[("Zip files", "*.zip"), ("All files", "*")],
        )
        root.destroy()
        if path:
            return path
    except Exception as exc:  # no tkinter, or no display
        log("No window picker available (%s)." % exc)

    return input("Path to the zip file: ").strip().strip("'\"")


def get_auth():
    email = os.environ.get("CLOUDFLARE_EMAIL") or input(
        "Cloudflare email [%s]: " % DEFAULT_EMAIL
    ).strip() or DEFAULT_EMAIL
    key = os.environ.get("CLOUDFLARE_API_KEY") or getpass.getpass(
        "Cloudflare global API key (not shown): "
    ).strip()
    if not key:
        sys.exit("No Cloudflare key given. Stop.")
    return email, key


def headers(email, key, extra=None):
    h = {"X-Auth-Email": email, "X-Auth-Key": key}
    if extra:
        h.update(extra)
    return h


def object_url(key):
    return "%s/accounts/%s/r2/buckets/%s/objects/%s" % (
        API,
        ACCOUNT_ID,
        BUCKET,
        urllib.parse.quote(key, safe="/"),
    )


def object_exists(email, key, object_key, size):
    """True if the bucket already holds this key with the same size.

    Cloudflare does not allow HEAD on this path, so ask for the first byte
    with a Range request and read the total size from the reply.
    """
    req = urllib.request.Request(
        object_url(object_key),
        headers=headers(email, key, {"Range": "bytes=0-0"}),
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            resp.read()
            total = None
            content_range = resp.headers.get("Content-Range") or ""
            if "/" in content_range:
                total = int(content_range.rsplit("/", 1)[1])
            elif resp.headers.get("Content-Length"):
                total = int(resp.headers["Content-Length"])
            return total == size
    except urllib.error.HTTPError as exc:
        if exc.code in (404, 400, 405):
            return False
        raise
    except urllib.error.URLError:
        raise


class ProgressReader:
    """Wrap the zip stream to count bytes and show a simple percentage."""

    def __init__(self, stream, total):
        self.stream = stream
        self.total = total
        self.done = 0
        self.last = 0.0

    def read(self, size=-1):
        chunk = self.stream.read(size)
        if chunk:
            self.done += len(chunk)
            now = time.time()
            if now - self.last > 2.0 or self.done == self.total:
                pct = self.done * 100.0 / self.total if self.total else 100.0
                sys.stdout.write(
                    "\r    %6.1f%%  %s of %s" % (pct, human(self.done), human(self.total))
                )
                sys.stdout.flush()
                self.last = now
        return chunk


def upload(email, key, object_key, stream, size, content_type):
    body = ProgressReader(stream, size)
    req = urllib.request.Request(
        object_url(object_key),
        data=body,
        method="PUT",
        headers=headers(
            email, key, {"Content-Type": content_type, "Content-length": str(size)}
        ),
    )
    with urllib.request.urlopen(req, timeout=900) as resp:
        resp.read()
        sys.stdout.write("\n")
        if not 200 <= resp.status < 300:
            raise IOError("Cloudflare returned HTTP %s" % resp.status)


def audio_entries(zf):
    for info in zf.infolist():
        if info.is_dir():
            continue
        name = info.filename.replace("\\", "/")
        parts = name.split("/")
        if any(p in IGNORE_PARTS for p in parts):
            continue
        ext = os.path.splitext(name)[1].lower()
        if ext not in AUDIO_TYPES:
            continue
        yield info, name, AUDIO_TYPES[ext]


def main():
    log("Cloudflare R2 uploader")
    log("Bucket: %s" % BUCKET)
    log("")

    path = pick_zip()
    if not path or not os.path.isfile(path):
        sys.exit("Zip file not found: %r" % path)

    email, key = get_auth()

    try:
        zf = zipfile.ZipFile(path)
    except zipfile.BadZipFile:
        sys.exit("That file is not a zip file: %s" % path)

    entries = list(audio_entries(zf))
    if not entries:
        sys.exit("No music files found in the zip (mp3, m4a, wav, flac, aac, ogg).")

    total_bytes = sum(i.file_size for i, _, _ in entries)
    log("")
    log("Found %d tracks, %s in total." % (len(entries), human(total_bytes)))
    log("")

    uploaded = skipped = failed = 0
    sent_bytes = 0
    errors = []
    started = time.time()

    for n, (info, name, ctype) in enumerate(entries, 1):
        log("[%d/%d] %s  (%s)" % (n, len(entries), name, human(info.file_size)))
        try:
            if object_exists(email, key, name, info.file_size):
                log("    already in the bucket, skip")
                skipped += 1
                continue
            with zf.open(info) as stream:
                upload(email, key, name, stream, info.file_size, ctype)
            log("    done")
            uploaded += 1
            sent_bytes += info.file_size
        except (urllib.error.HTTPError, urllib.error.URLError, IOError, OSError) as exc:
            detail = ""
            if isinstance(exc, urllib.error.HTTPError):
                try:
                    detail = exc.read().decode("utf-8", "replace")[:300]
                except Exception:
                    detail = ""
                if exc.code == 401 or exc.code == 403:
                    sys.exit(
                        "Cloudflare refused the key (HTTP %s). Check the email and the "
                        "global API key. %s" % (exc.code, detail)
                    )
            log("    FAILED: %s %s" % (exc, detail))
            failed += 1
            errors.append(name)

    mins = (time.time() - started) / 60.0
    log("")
    log("Finished in %.1f minutes." % mins)
    log("Uploaded: %d   Skipped: %d   Failed: %d" % (uploaded, skipped, failed))
    log("Sent: %s" % human(sent_bytes))
    if errors:
        log("")
        log("These failed. Run the script again with the same zip to retry:")
        for name in errors:
            log("  - %s" % name)

    log("")
    log("Your tracks are online. The audio address is:")
    if entries:
        log("  https://pyungin.com/api/audio/%s"
            % urllib.parse.quote(entries[0][1], safe="/"))
    log("Use the same path for every track, for example /api/audio/%s" % "tracks/name.mp3")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nStopped. Run it again to continue.")
        sys.exit(130)
