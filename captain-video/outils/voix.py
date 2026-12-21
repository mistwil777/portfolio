# Génère la voix off (edge-tts, gratuit) et les horaires de la vidéo.
import sys; sys.stdout.reconfigure(encoding="utf-8")
# Entrée : voix-off-tts.txt (une réplique par ligne ; écrire les noms propres comme ils doivent sonner, ex. « Atlasse »).
# Sortie : assets/voice/v1.mp3…vN.mp3, assets/timing.js (pour la 3D) et assets/timing.json (pour outils/mix.py).
# Usage  : python outils/voix.py [--voix fr-FR-HenriNeural] [--debit +4%] [--intro 4.0] [--ecart 0.47] [--fin 2.0] [--lignes 3,5]
import argparse, json, os, subprocess, sys, time

p = argparse.ArgumentParser()
p.add_argument("--voix", default="fr-FR-HenriNeural")
p.add_argument("--debit", default="+4%")
p.add_argument("--intro", type=float, default=4.0, help="secondes avant la 1re réplique")
p.add_argument("--ecart", type=float, default=0.47, help="respiration entre répliques")
p.add_argument("--fin", type=float, default=2.0, help="secondes après la dernière réplique")
p.add_argument("--lignes", default="", help="ne régénérer que ces répliques (ex. 3,5)")
a = p.parse_args()

PY = os.environ.get("TTS_PYTHON", sys.executable)  # python qui a edge-tts + truststore
ici = os.path.dirname(os.path.abspath(__file__))
lignes = [l.strip() for l in open("voix-off-tts.txt", encoding="utf-8") if l.strip()]
os.makedirs("assets/voice", exist_ok=True)
cibles = {int(x) for x in a.lignes.split(",") if x} or set(range(1, len(lignes) + 1))

def duree(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    return float(r.stdout.strip()) if r.stdout.strip() else 0.0

for i, txt in enumerate(lignes, 1):
    if i not in cibles: continue
    f = f"assets/voice/v{i}.mp3"
    for essai in range(6):  # le service échoue parfois : on réessaie
        subprocess.run([PY, "-I", os.path.join(ici, "tts_edge.py"), "--voice", a.voix, f"--rate={a.debit}", "--text", txt, "--write-media", f], stdin=subprocess.DEVNULL, capture_output=True)
        if os.path.exists(f) and duree(f) > 0.3: break
        time.sleep(3)
    else:
        sys.exit(f"échec de la réplique {i}")
    print(f"v{i} {duree(f):.2f} s")

vo, t = [], a.intro
for i in range(1, len(lignes) + 1):
    d = round(duree(f"assets/voice/v{i}.mp3"), 3); vo.append([round(t, 2), d]); t += d + a.ecart
total = round(t - a.ecart + a.fin, 2)
json.dump({"vo": vo, "duree": total}, open("assets/timing.json", "w"), indent=1)
open("assets/timing.js", "w", encoding="utf-8").write(
    "// Généré par outils/voix.py — ne pas éditer à la main.\n"
    f"export const VO = {json.dumps(vo)};\nexport const S = VO.map((v) => v[0]);\nexport const DURATION = {total};\n")
print(f"durée totale {total} s -> assets/timing.js")

# reporte la durée sur index.html (#root, #c3d, #mix) et place la carte de fin 0,2 s avant la dernière réplique
import re
h = open("index.html", encoding="utf-8").read()
for i in ("root", "c3d", "mix"):
    h = re.sub(rf'(id="{i}"[^>]*?data-duration=")[\d.]+', rf"\g<1>{total}", h)
debut_fin = round(max(0, vo[-1][0] - 0.2), 2)
h = re.sub(r'(id="outro"[^>]*?data-start=")[\d.]+(" data-duration=")[\d.]+', rf"\g<1>{debut_fin}\g<2>{round(total - debut_fin, 2)}", h)
open("index.html", "w", encoding="utf-8").write(h)
print(f"index.html mis à jour (fin à {debut_fin} s)")
