// Ouverture : champ d'étoiles en mouvement lent (le portrait en particules a été retiré).
import { stage, run, particles } from './fx.js?v=18';

const H = stage(document.getElementById('hero'), { bloom: .32, threshold: .7, fog: 0, exposure: 1, env: .2, grain: .035 });
H.cam.position.set(0, 0, 14); H.cam.lookAt(0, 0, 0);
const dust = particles(1800, { r0: 5, r1: 22, size: 40, gain: .6 }); H.scene.add(dust);
run([H], t => { dust.tick(t * .3); });
