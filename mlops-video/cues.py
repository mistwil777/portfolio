# Bruitages mlOps : (scène, décalage s, fichier dans assets/audio/sfx, gain dB). Scène k = début de la réplique k ; 0 = temps absolu.
CUES = [
    (0, 0.05, "impact-bass-1.mp3", -4), (0, 0.9, "whoosh-cinematic.mp3", -9),
    # 1 · le coffre : requêtes extérieures qui rebondissent
    (1, 0.2, "bourdon.wav", -15),
] + [(1, 0.1 + 0.78 * i, "impact-bass-2.mp3", -17) for i in range(9)] + [
    # 2 · la porte s'ouvre, l'usine démarre
    (2, -0.1, "servo.wav", -9), (2, 0.9, "impact-bass-1.mp3", -7), (2, 1.6, "whoosh-cinematic.mp3", -10), (2, 2.6, "bourdon.wav", -13), (2, 4.4, "ping.mp3", -9),
    # 3 · cadrage : cahier des charges, modules, sources, jauge
    (3, 0.0, "whoosh.mp3", -9), (3, 2.1, "pop.mp3", -9),
] + [(3, 2.6 + 0.35 * i, "pop.mp3", -9) for i in range(4)] + [(3, 4.5 + 0.42 * j, "click.mp3", -11) for j in range(8)] + [
    (3, 5.7, "scan.wav", -9), (3, 8.0, "sparkle.mp3", -10),
    # 4 · ingestion : le brut se scelle
    (4, 0.0, "bourdon.wav", -16),
] + [(4, 0.65 + 0.3 * i, "click-soft.mp3", -10) for i in range(7)] + [
    (4, 5.0, "whoosh-short.mp3", -9), (4, 5.65, "impact-bass-2.mp3", -9), (4, 5.7, "soudure.mp3", -10), (4, 6.0, "chime.mp3", -9),
    # 5 · portiques déterministes, rejets, un seul portique IA
    (5, 0.0, "servo.wav", -15),
] + [(5, tk, "glitch-1.mp3", -13) for tk in (2.8, 4.5, 5.2, 6.8, 8.1, 9.65, 10.4)] + [
    (5, 6.9, "scan.wav", -8), (5, 8.5, "sparkle.mp3", -10),
    # 6 · entraînement, banc d'essai
    (6, 0.9, "riser.mp3", -14),
] + [(6, 1.7 + 0.5 * i, "click.mp3", -9) for i in range(4)] + [(6, 4.4, "whoosh.mp3", -10)] + [(6, 5.85 + 0.85 * i, "impact-bass-2.mp3", -9) for i in range(4)] + [(6, 6.1 + 0.85 * i, "click-soft.mp3", -10) for i in range(4)] + [
    # 7 · porte de déploiement
    (7, 1.4, "whoosh-short.mp3", -10), (7, 2.0, "error.mp3", -8), (7, 3.5, "whoosh-short.mp3", -11), (7, 5.0, "servo.wav", -10), (7, 5.2, "chime.mp3", -8),
    (7, 6.8, "impact-bass-2.mp3", -8), (7, 7.05, "pop.mp3", -8), (7, 7.2, "chime.mp3", -7), (7, 7.3, "sparkle.mp3", -9),
    # 8 · site isolé, orchestrateur
    (8, 0.2, "whoosh-short.mp3", -10), (8, 1.5, "ping.mp3", -9), (8, 1.65, "ping.mp3", -9), (8, 1.8, "ping.mp3", -9), (8, 3.2, "whoosh.mp3", -10), (8, 3.5, "chime.mp3", -7),
    # 9 · boucle des retours
    (9, 2.5, "riser.mp3", -15),
] + [(9, 1.2 + 0.34 * i, "click-soft.mp3", -10) for i in range(11)] + [
    (9, 4.3, "notification.mp3", -9), (9, 4.35, "whoosh-cinematic.mp3", -9),
    # 10 · passerelle à trois niveaux
    (10, 0.7, "key-press.mp3", -11), (10, 2.3, "key-press.mp3", -11), (10, 4.0, "key-press.mp3", -11),
    (10, 1.6, "ping.mp3", -8), (10, 3.0, "glitch-2.mp3", -12), (10, 3.2, "chime.mp3", -8), (10, 4.9, "impact-bass-2.mp3", -9), (10, 5.3, "click.mp3", -8), (10, 6.7, "sparkle.mp3", -10),
    # 11 · final
    (11, -1.2, "riser.mp3", -9), (11, 0.0, "impact-bass-1.mp3", -5), (11, 0.3, "chime.mp3", -8),
]
