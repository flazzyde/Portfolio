from pathlib import Path
from collections import Counter
import os
import time

# Alle Code-Dateiendungen, die gezählt werden
EXTENSIONS = {
    ".py", ".pyw", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".htm", ".css", ".scss", ".sass",
    ".json", ".xml", ".yaml", ".yml", ".toml",
    ".c", ".h", ".cpp", ".hpp", ".cc", ".cs",
    ".java", ".kt", ".go", ".rs", ".php",
    ".rb", ".swift", ".dart", ".lua", ".r",
    ".sql", ".sh", ".bat", ".cmd", ".ps1",
    ".psm1", ".psd1", ".md", ".txt", ".vue",
    ".svelte", ".astro", ".graphql", ".proto",
    ".gradle", ".makefile", ".dockerfile",
    ".tf", ".hcl", ".ini", ".cfg", ".conf",
    ".properties", ".env", ".ipynb",
}

# Diese Ordner werden komplett übersprungen
SKIP_DIRS = {
    ".git", ".svn", ".hg",
    ".idea", ".pytest_cache", ".mypy_cache",
    ".ruff_cache", ".tox", ".nox",
    "__pycache__", "node_modules",
    "venv", ".venv", "env", ".env",
    "site-packages", "vendor",
    "cache", "caches", "temp", "tmp",
    "logs", "log",
    "build", "dist", "out", "target",
    "bin", "obj", "coverage",
    ".next", ".nuxt", ".svelte-kit",
    ".turbo", ".parcel-cache",
    ".angular", ".gradle",
    "bower_components",
}

SKIP_EXTENSIONS = {
    ".pyc", ".pyo", ".class", ".o", ".obj",
    ".dll", ".exe", ".so", ".a", ".lib",
    ".bin", ".dat", ".db", ".sqlite",
    ".zip", ".rar", ".7z", ".tar", ".gz",
    ".jpg", ".jpeg", ".png", ".gif", ".webp",
    ".mp3", ".mp4", ".pdf", ".docx", ".xlsx",
}

def main():
    root = Path(input("Pfad zum Coding-Laufwerk: ").strip().strip('"'))

    if not root.is_dir():
        print("Ungültiger Ordner oder Laufwerk.")
        return

    total_files = 0
    total_lines = 0
    total_chars = 0
    total_bytes = 0
    errors = 0

    extensions = Counter()
    start = time.time()

    def walk_error(error):
        nonlocal errors
        errors += 1

    print(f"\nScanne: {root}\n")

    for current, dirs, files in os.walk(
        root,
        topdown=True,
        followlinks=False,
        onerror=walk_error
    ):
        # Cache- und Build-Ordner entfernen
        dirs[:] = [
            d for d in dirs
            if d.lower() not in SKIP_DIRS
            and not os.path.islink(os.path.join(current, d))
        ]

        for filename in files:
            path = Path(current) / filename
            ext = path.suffix.lower()

            # Nur bekannte Code-Dateien
            if ext not in EXTENSIONS:
                continue

            if ext in SKIP_EXTENSIONS:
                continue

            try:
                size = path.stat().st_size

                if size == 0:
                    total_files += 1
                    extensions[ext] += 1
                    continue

                file_lines = 0
                file_chars = 0

                # UTF-8 lesen, ungültige Zeichen ersetzen
                with open(
                    path,
                    "r",
                    encoding="utf-8",
                    errors="replace",
                    newline=None
                ) as f:
                    for line in f:
                        file_lines += 1
                        file_chars += len(line.rstrip("\r\n"))

                total_files += 1
                total_lines += file_lines
                total_chars += file_chars
                total_bytes += size
                extensions[ext] += 1

            except (OSError, UnicodeError):
                errors += 1

        # Fortschritt anzeigen
        if total_files and total_files % 10000 == 0:
            print(f"{total_files:,} Dateien verarbeitet...")

    duration = time.time() - start

    print("\n" + "=" * 40)
    print("       CODING-LAUFWERK STATS")
    print("=" * 40)

    print(f"Dateien:       {total_files:,}")
    print(f"Zeilen:        {total_lines:,}")
    print(f"Zeichen:       {total_chars:,}")
    print(f"Dateigröße:    {total_bytes / 1024**3:.2f} GB")
    print(f"Fehler:        {errors:,}")
    print(f"Dauer:         {duration:.1f} Sekunden")

    print("\nDateien nach Endung:")
    for ext, count in extensions.most_common():
        print(f"{ext:12} {count:>10,}")

    print("=" * 40)

    # Statistik als Textdatei speichern
    output = root / "coding_stats.txt"

    try:
        with open(output, "w", encoding="utf-8") as f:
            f.write("CODING-LAUFWERK STATS\n")
            f.write(f"Dateien: {total_files:,}\n")
            f.write(f"Zeilen: {total_lines:,}\n")
            f.write(f"Zeichen: {total_chars:,}\n")
            f.write(f"Dateigröße: {total_bytes / 1024**3:.2f} GB\n")
            f.write(f"Fehler: {errors:,}\n")
            f.write(f"Dauer: {duration:.1f} Sekunden\n")

            f.write("\nDateien nach Endung:\n")
            for ext, count in extensions.most_common():
                f.write(f"{ext}: {count:,}\n")

        print(f"\nStats gespeichert: {output}")

    except OSError as e:
        print(f"Stats konnten nicht gespeichert werden: {e}")

if __name__ == "__main__":
    main()