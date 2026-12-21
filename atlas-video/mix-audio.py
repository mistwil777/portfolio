# Mixage ATLAS v2 : voix Henri + musique « Lifelike » (Alexi Action, CC BY 3.0) baissée sous la voix
# (sidechain) + bruitages calés sur l'image. Sortie : assets/audio/mix.wav (-16 LUFS).
# Usage : python mix-audio.py
import subprocess, os

DUREE = 92.5
A = "assets/audio"
VO = [(4.0, 8.424), (12.89, 7.152), (20.52, 12.0), (32.99, 8.736), (42.19, 12.0), (54.66, 11.064), (66.2, 8.184), (74.85, 9.72), (85.04, 5.904)]
# débuts de scène pour lesquels les bruitages ont été calés ; ils suivent les nouveaux débuts
ANCIENS = [0, 4.0, 12.85, 20.47, 32.87, 42.07, 54.47, 65.96, 74.56, 84.75]

def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

# bruitages synthétiques complémentaires
run(["-f", "lavfi", "-i", "aevalsrc='0.35*sin(2*PI*(300*t+260*t*t))*(0.6+0.4*sin(2*PI*18*t))*exp(-1.2*t)':s=48000:d=1.6", "-af", "afade=t=in:d=0.05,afade=t=out:st=1.3:d=0.3", f"{A}/sfx/scan.wav"])
run(["-f", "lavfi", "-i", "aevalsrc='0.25*sin(2*PI*110*t+3*sin(2*PI*7*t))+0.12*sin(2*PI*220*t)':s=48000:d=3.8", "-af", "lowpass=f=900,afade=t=in:d=0.3,afade=t=out:st=3.3:d=0.5", f"{A}/sfx/bourdon.wav"])
run(["-f", "lavfi", "-i", "aevalsrc='0.3*sin(2*PI*(520+180*sin(2*PI*1.4*t))*t)*(0.7+0.3*sin(2*PI*40*t))':s=48000:d=1.1", "-af", "highpass=f=200,lowpass=f=3000,afade=t=in:d=0.08,afade=t=out:st=0.8:d=0.3", f"{A}/sfx/servo.wav"])

# (temps, fichier, gain dB, [début dans le fichier], [durée max])
S = "sfx/"
CUES = [
    (0.05, "impact-bass-1.mp3", -4), (0.0, "riser.mp3", -9, 6.7, 3.3), (1.2, "scan.wav", -8), (2.15, "whoosh-cinematic.mp3", -8),
    (3.3, "impact-bass-2.mp3", -3), (5.0, "whoosh.mp3", -12),
    (7.2, "pop.mp3", -9), (8.2, "pop.mp3", -9), (9.0, "pop.mp3", -9), (9.2, "scan.wav", -9), (10.3, "sparkle.mp3", -7), (12.0, "whoosh-short.mp3", -10),
    (13.6, "impact-bass-2.mp3", -5), (13.62, "glitch-1.mp3", -16),
    *[(16.25 + i * 0.08, "click-soft.mp3", -13) for i in range(10)],
    (17.45, "error.mp3", -11), (18.75, "ping.mp3", -7), (18.8, "sparkle.mp3", -9), (20.2, "whoosh-short.mp3", -11),
    (21.27, "scan.wav", -10), (23.17, "notification.mp3", -7), (24.67, "scan.wav", -12), (25.87, "glitch-1.mp3", -15), (26.6, "whoosh.mp3", -11),
    (27.27, "soudure.mp3", -9, 0.0, 2.3), (27.3, "etincelles.mp3", -14, 0.0, 2.2), (28.37, "servo.wav", -10),
    *[(29.52 + i * 0.7, "key-press.mp3", -6) for i in range(4)], (31.77, "chime.mp3", -6), (31.8, "impact-bass-1.mp3", -12),
    (33.2, "whoosh-cinematic.mp3", -9), (34.27, "ping.mp3", -8), (36.07, "ping.mp3", -7), (38.07, "ping.mp3", -6), (38.27, "etincelles.mp3", -12, 0.0, 1.5),
    (39.87, "whoosh-short.mp3", -9), (41.17, "click.mp3", -8), (41.2, "sparkle.mp3", -10), (42.0, "whoosh.mp3", -11),
    (43.47, "bourdon.wav", -12), *[(45.47 + i * 0.45, "key-press.mp3", -9) for i in range(4)],
    (47.47, "error.mp3", -4), (47.47, "impact-bass-1.mp3", -10), (48.77, "typing.mp3", -12), (49.67, "glitch-2.mp3", -10),
    (50.97, "etincelles.mp3", -12, 0.0, 1.3), (51.0, "soudure.mp3", -14, 3.0, 1.2), (52.17, "scan.wav", -10),
    (53.07, "chime.mp3", -3), (53.07, "sparkle.mp3", -7), (53.1, "impact-bass-2.mp3", -10),
    (54.3, "whoosh-cinematic.mp3", -10), (55.47, "click-soft.mp3", -10), (58.27, "error.mp3", -9), (58.3, "glitch-3.mp3", -12),
    (61.87, "chime.mp3", -7), (63.07, "whoosh-short.mp3", -10), (63.2, "typing.mp3", -13), (63.4, "sparkle.mp3", -10),
    (65.7, "whoosh-cinematic.mp3", -10), (68.96, "ping.mp3", -10), (71.36, "sparkle.mp3", -6), (72.4, "whoosh-cinematic.mp3", -10),
    (77.46, "servo.wav", -10), (77.5, "pop.mp3", -9), (78.46, "ping.mp3", -8), (79.5, "whoosh-cinematic.mp3", -8),
    (80.46, "scan.wav", -10), (81.86, "pop.mp3", -8), (82.26, "whoosh.mp3", -8), (83.76, "impact-bass-2.mp3", -5), (83.8, "chime.mp3", -6),
    (84.7, "impact-bass-1.mp3", -9),
]

def recale(t):
    nouveaux = [0] + [v[0] for v in VO]
    k = max(i for i, a in enumerate(ANCIENS) if a <= t + 1e-6)
    return t + nouveaux[k] - ANCIENS[k]
CUES = [(recale(c[0]),) + tuple(c[1:]) for c in CUES]

# 1. piste de bruitages
ins, chains = [], []
for i, c in enumerate(CUES):
    t, f, g = c[0], c[1], c[2]
    ss, du = (c[3], c[4]) if len(c) > 3 else (0, None)
    ins += ["-ss", str(ss)] + (["-t", str(du)] if du else []) + ["-i", f"{A}/{S}{f}"]
    fade = f",afade=t=out:st={max(0, du - 0.3)}:d=0.3" if du else ""
    chains.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g - 9}dB{fade},adelay={int(t * 1000)}:all=1[s{i}]")
graph = ";".join(chains) + ";" + "".join(f"[s{i}]" for i in range(len(CUES))) + f"amix=inputs={len(CUES)}:normalize=0,apad,atrim=0:{DUREE}[out]"
run([*ins, "-filter_complex", graph, "-map", "[out]", "-ar", "48000", f"{A}/bruitages.wav"])

# 2. piste voix
ins, chains = [], []
for i, (t, d) in enumerate(VO):
    ins += ["-i", f"assets/voice2/v{i + 1}.mp3"]
    chains.append(f"[{i}:a]loudnorm=I=-16:TP=-2,aresample=48000,aformat=channel_layouts=stereo,adelay={int(t * 1000)}:all=1[v{i}]")
graph = ";".join(chains) + ";" + "".join(f"[v{i}]" for i in range(len(VO))) + f"amix=inputs={len(VO)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,apad=whole_dur={DUREE},atrim=0:{DUREE}[out]"
run([*ins, "-filter_complex", graph, "-map", "[out]", "-ar", "48000", f"{A}/voix.wav"])

# 3. musique baissée sous la voix (sidechain) + fondu final, puis mix
graph = ("[0:a]volume=-10dB,afade=t=in:d=1.0,afade=t=out:st=88.5:d=4[m];"
         "[1:a]asplit=3[vk][vm][vs];"
         "[2:a][vs]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[sd];"
         "[m][vk]sidechaincompress=threshold=0.015:ratio=12:attack=40:release=500:makeup=1[md];"
         "[md][vm][sd]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=92.5,atrim=0:92.5[out]")
run(["-i", f"{A}/musique-src.wav", "-i", f"{A}/voix.wav", "-i", f"{A}/bruitages.wav", "-filter_complex", graph, "-map", "[out]", "-ar", "48000", "-t", str(DUREE), f"{A}/mix.wav"])
# stem de contrôle : musique seule après ducking
run(["-i", f"{A}/musique-src.wav", "-i", f"{A}/voix.wav", "-filter_complex", "[0:a]volume=-10dB[m];[m][1:a]sidechaincompress=threshold=0.015:ratio=12:attack=40:release=500:makeup=1[out]", "-map", "[out]", "-t", str(DUREE), f"{A}/controle-musique.wav"])
print("mix ok")
