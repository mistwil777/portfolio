# Mixage : voix + musique (baissée automatiquement sous la voix) + bruitages calés sur les scènes.
import sys; sys.stdout.reconfigure(encoding="utf-8")
# Entrées : assets/timing.json (outils/voix.py), assets/audio/musique.(mp3|wav|opus), cues.py (liste CUES du projet).
# Sortie  : assets/audio/mix.wav à -16 LUFS. Usage : python outils/mix.py [--musique-db -10] [--debut-musique 0]
# Format d'un bruitage dans cues.py : (scène, décalage s, "fichier", gain dB[, début dans le fichier, durée max])
#   scène 0 = temps absolu ; scène k = début de la réplique k (on suit la voix, même si elle change).
import argparse, glob, json, os, subprocess, sys
sys.path.insert(0, os.getcwd())
from cues import CUES

p = argparse.ArgumentParser(); p.add_argument("--musique-db", type=float, default=-10); p.add_argument("--debut-musique", type=float, default=0)
p.add_argument("--sfx-db", type=float, default=-9, help="gain global des bruitages"); a = p.parse_args()
T = json.load(open("assets/timing.json")); VO, D = T["vo"], T["duree"]
A = "assets/audio"
def run(args): subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

# bruitages synthétiques de base (scan, bourdon, servo)
SYN = {"scan": ("0.35*sin(2*PI*(300*t+260*t*t))*(0.6+0.4*sin(2*PI*18*t))*exp(-1.2*t)", 1.6, "afade=t=out:st=1.3:d=0.3"),
       "bourdon": ("0.25*sin(2*PI*110*t+3*sin(2*PI*7*t))+0.12*sin(2*PI*220*t)", 3.8, "lowpass=f=900,afade=t=in:d=0.3,afade=t=out:st=3.3:d=0.5"),
       "servo": ("0.3*sin(2*PI*(520+180*sin(2*PI*1.4*t))*t)*(0.7+0.3*sin(2*PI*40*t))", 1.1, "highpass=f=200,lowpass=f=3000,afade=t=out:st=0.8:d=0.3")}
for nom, (expr, d, af) in SYN.items():
    if not os.path.exists(f"{A}/sfx/{nom}.wav"): run(["-f", "lavfi", "-i", f"aevalsrc='{expr}':s=48000:d={d}", "-af", af, f"{A}/sfx/{nom}.wav"])

def quand(scene, dt): return (VO[scene - 1][0] if scene else 0) + dt
ins, ch = [], []
for i, c in enumerate(CUES):
    sc, dt, f, g = c[:4]; ss, du = (c[4], c[5]) if len(c) > 5 else (0, None)
    ins += ["-ss", str(ss)] + (["-t", str(du)] if du else []) + ["-i", f"{A}/sfx/{f}"]
    fade = f",afade=t=out:st={max(0, du - 0.3)}:d=0.3" if du else ""
    ch.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g + a.sfx_db}dB{fade},adelay={int(quand(sc, dt) * 1000)}:all=1[s{i}]")
run([*ins, "-filter_complex", ";".join(ch) + ";" + "".join(f"[s{i}]" for i in range(len(CUES))) + f"amix=inputs={len(CUES)}:normalize=0,apad=whole_dur={D},atrim=0:{D}[o]", "-map", "[o]", "-ar", "48000", f"{A}/bruitages.wav"])

ins, ch = [], []
for i, (t, d) in enumerate(VO):
    ins += ["-i", f"assets/voice/v{i + 1}.mp3"]
    ch.append(f"[{i}:a]loudnorm=I=-16:TP=-2,aresample=48000,aformat=channel_layouts=stereo,adelay={int(t * 1000)}:all=1[v{i}]")
run([*ins, "-filter_complex", ";".join(ch) + ";" + "".join(f"[v{i}]" for i in range(len(VO))) + f"amix=inputs={len(VO)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,apad=whole_dur={D},atrim=0:{D}[o]", "-map", "[o]", "-ar", "48000", f"{A}/voix.wav"])

mus = (glob.glob(f"{A}/musique.*") or [None])[0]
if not mus: sys.exit("pas de musique : déposer assets/audio/musique.mp3")
g = (f"[0:a]volume={a.musique_db}dB,afade=t=in:d=1.0,afade=t=out:st={D - 4}:d=4[m];[1:a]asplit=3[vk][vm][vs];"
     "[2:a][vs]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[sd];"
     "[m][vk]sidechaincompress=threshold=0.015:ratio=12:attack=40:release=500:makeup=1[md];"
     f"[md][vm][sd]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={D},atrim=0:{D}[o]")
run(["-ss", str(a.debut_musique), "-i", mus, "-i", f"{A}/voix.wav", "-i", f"{A}/bruitages.wav", "-filter_complex", g, "-map", "[o]", "-ar", "48000", f"{A}/mix.wav"])
print(f"mix ok ({D} s) -> {A}/mix.wav")
