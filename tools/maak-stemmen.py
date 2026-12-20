#!/usr/bin/env python3
"""Spreekt alle roasts uit de quiz in als mp3 (Nederlandse computerstem).

Gebruik:  pip install edge-tts   en dan   python3 tools/maak-stemmen.py [quizbestand]

Leest de lijst PEOPLE uit het quizbestand (standaard test.html), en maakt voor
elke roast stem/<code>.mp3. De code is een hash van naam + roasttekst, dus een
gewijzigde of nieuwe roast krijgt vanzelf een nieuw bestand. Bestaande bestanden
worden overgeslagen; bestanden die bij geen roast meer horen worden verwijderd.
De quiz rekent dezelfde code uit (functie stemCode) en speelt het bestand af.
"""
import asyncio, json, os, re, subprocess, sys

STEM = "nl-NL-FennaNeural"     # gekozen stem (Kevin, 20 dec)
RATE = "+0%"                   # normaal tempo
PITCH = "+0Hz"                 # normale toonhoogte

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "stem")
EXTRA = {"aan": "De voorleesstem staat aan. Proost!"}


def code(naam, tekst):
    """FNV-1a 32 bit over UTF-16 code units, gelijk aan stemCode() in de quiz."""
    h = 0x811C9DC5
    s = naam + "|" + tekst
    data = s.encode("utf-16-le")
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


def uitspraak(t):
    return re.sub(r"roast", "roost", re.sub(r"\s+", " ", t), flags=re.I).strip()


async def spreek(tekst, pad):
    import edge_tts
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    err = None
    for poging in range(8):
        try:
            c = edge_tts.Communicate(tekst, STEM, rate=RATE, pitch=PITCH, proxy=proxy)
            await c.save(pad + ".tmp")
            if os.path.getsize(pad + ".tmp") > 1000:
                os.replace(pad + ".tmp", pad)
                return True
        except Exception as e:  # de dienst verbreekt soms de verbinding
            err = e
        await asyncio.sleep(1.5 + poging)
    print("MISLUKT:", os.path.basename(pad), err)
    return False


async def main():
    bron = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "test.html")
    html = open(bron, encoding="utf-8").read()
    people = json.loads(re.search(r"const PEOPLE=(\[.*?\]\]);", html, re.S).group(1))
    os.makedirs(OUT, exist_ok=True)
    nodig = {"stil.mp3"}
    todo = []
    for naam, tekst in people:
        f = code(naam, tekst) + ".mp3"
        nodig.add(f)
        todo.append((uitspraak(f"De roast van {naam}. {tekst}"), f))
    m = re.search(r"const KRETEN=(\{.*?\});", html, re.S)
    for groep in (json.loads(m.group(1)).values() if m else []):
        for t in groep:  # Haagse kreten bij het shotjesmoment, fonetisch geschreven
            f = "k-" + code("kreet", t) + ".mp3"
            nodig.add(f)
            todo.append((t, f))
    for k, t in EXTRA.items():
        nodig.add(k + ".mp3")
        todo.append((t, k + ".mp3"))
    nieuw = 0
    for tekst, f in todo:
        pad = os.path.join(OUT, f)
        if not os.path.exists(pad):
            nieuw += await spreek(tekst, pad)
    stil = os.path.join(OUT, "stil.mp3")
    if not os.path.exists(stil):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                        "-t", "0.2", "-b:a", "32k", stil], check=True)
    weg = [f for f in os.listdir(OUT) if f.endswith(".mp3") and f not in nodig]
    for f in weg:
        os.remove(os.path.join(OUT, f))
    print(f"{len(people)} roasts, {nieuw} nieuw ingesproken, {len(weg)} oude verwijderd.")


asyncio.run(main())
