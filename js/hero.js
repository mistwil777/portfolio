// Ouverture : champ d'étoiles en mouvement lent (le portrait en particules a été retiré).
import { COL, stage, run, particles } from './fx.js?v=18';

const H = stage(document.getElementById('hero'), { bloom: .5, threshold: .55, fog: 0, exposure: 1.05, env: .2, grain: .035 });
H.cam.position.set(0, 0, 14); H.cam.lookAt(0, 0, 0);
const far = particles(2600, { r0: 6, r1: 30, size: 90, gain: 1.7, color: COL.ink }), near = particles(500, { r0: 3, r1: 12, size: 130, gain: 1.4, color: COL.ink });
H.scene.add(far, near);
run([H], t => { far.tick(t * .3); near.tick(t * .3 + 9); far.rotation.y = t * .012; far.rotation.x = Math.sin(t * .05) * .06; near.rotation.y = -t * .02; });
