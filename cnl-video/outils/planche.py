# Assemble les images clés d'un dossier en planches (PIL) : python outils/planche.py <dossier> <sortie_prefixe> [colonnes] [par_planche]
import sys, glob, os
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3; par = int(sys.argv[4]) if len(sys.argv) > 4 else 6
fs = sorted(glob.glob(os.path.join(d, "frame-*.png")))
for n in range(0, len(fs), par):
    lot = fs[n:n + par]; w, h = 800, 450; rows = (len(lot) + cols - 1) // cols
    im = Image.new("RGB", (w * cols, h * rows), "#000")
    for i, f in enumerate(lot): im.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % cols) * w, (i // cols) * h))
    im.save(f"{out}{n // par + 1}.png"); print(f"{out}{n // par + 1}.png", [os.path.basename(f) for f in lot])
