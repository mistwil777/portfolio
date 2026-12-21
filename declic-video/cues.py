# Bruitages Déclic : (scène, décalage s, fichier dans assets/audio/sfx, gain dB[, début dans le fichier, durée max])
# scène 0 = temps absolu ; scène k = relatif au début de la réplique k.
CUES = [
    (0, 0.05, "impact-bass-1.mp3", -3), (0, 0.3, "whoosh-cinematic.mp3", -8),
    (1, 3.85, "glitch-1.mp3", -7), (1, 4.85, "glitch-2.mp3", -7), (1, 5.85, "glitch-3.mp3", -7), (1, 5.9, "sparkle.mp3", -10),
    (2, -1.0, "whoosh-short.mp3", -10), (2, 1.1, "click.mp3", -3), (2, 1.25, "scan.wav", -6), (2, 2.8, "whoosh-short.mp3", -10), (2, 3.65, "ping.mp3", -5),
    (3, -1.0, "whoosh-short.mp3", -10), (3, 0.15, "sparkle.mp3", -8), (3, 1.15, "chime.mp3", -5), (3, 2.6, "pop.mp3", -8),
    (6, -1.00, "whoosh-short.mp3", -10), (6, 0.60, "pop.mp3", -8), (6, 3.50, "ping.mp3", -6), (6, 4.30, "ping.mp3", -6), (6, 5.00, "click-soft.mp3", -6),
    (6, 5.40, "whoosh-short.mp3", -8), (6, 6.50, "scan.wav", -9), (6, 7.90, "sparkle.mp3", -8),
    (6, 6.40, "whoosh-short.mp3", -10), (6, 9.00, "click-soft.mp3", -8), (6, 10.30, "error.mp3", -2), (6, 10.40, "impact-bass-2.mp3", -5),
    (7, -1.00, "whoosh-short.mp3", -10), (7, 0.30, "pop.mp3", -9), (7, 3.00, "riser.mp3", -12, 0, 1.2),
    (7, 4.00, "click-soft.mp3", -8), (7, 4.25, "click-soft.mp3", -8), (7, 4.50, "click-soft.mp3", -8), (7, 4.75, "click-soft.mp3", -8), (7, 5.00, "click-soft.mp3", -8),
    (7, 5.30, "chime.mp3", -5), (7, 5.35, "sparkle.mp3", -8),
    (8, -1.00, "whoosh-short.mp3", -10), (8, 0.30, "whoosh-short.mp3", -10), (8, 1.80, "pop.mp3", -9), (8, 4.50, "whoosh-short.mp3", -10), (8, 5.40, "impact-bass-2.mp3", -4), (8, 5.40, "click.mp3", -3),
    (9, -1.00, "whoosh-short.mp3", -10), (9, 0.20, "chime.mp3", -9),
    (9, 3.00, "whoosh-short.mp3", -10), (9, 4.30, "pop.mp3", -9),
] + [(9, 4.0 + 0.9 + 0.3 * i, "click-soft.mp3", -9) for i in range(8)] + [
    (9, 7.30, "ping.mp3", -5),
    (10, -1.0, "whoosh-short.mp3", -10), (10, 0.25, "sparkle.mp3", -6), (10, 0.3, "impact-bass-1.mp3", -4),

    # nouveaux plans : calendrier (réplique 4) et fiche élève (réplique 5)
    (4, -1.0, "whoosh-short.mp3", -10), (4, 0.3, "pop.mp3", -9), (4, 1.2, "click.mp3", -4), (4, 1.3, "chime.mp3", -5), (4, 2.0, "whoosh-short.mp3", -10), (4, 4.6, "pop.mp3", -9), (4, 5.4, "ping.mp3", -7), (4, 6.1, "ping.mp3", -7), (4, 6.8, "ping.mp3", -7),
    (5, -1.0, "whoosh-short.mp3", -10), (5, 0.3, "pop.mp3", -9), (5, 1.4, "click-soft.mp3", -8), (5, 1.8, "click-soft.mp3", -8), (5, 2.2, "click-soft.mp3", -8), (5, 2.8, "pop.mp3", -9), (5, 3.15, "pop.mp3", -9), (5, 3.5, "pop.mp3", -9), (5, 5.7, "pop.mp3", -8), (5, 6.5, "click.mp3", -3),
]
