# CNL Sourcing — histoire et storyboard (v3, à valider)

**Durée visée** : ~95 s · voix Henri · musique libre + bruitages · plan-séquence 3D.
**Fil rouge** : une commande réelle, de la demande d'une PME française à la livraison au Havre. Anna, la fondatrice (photo du site), pilote tout depuis **son espace** : la plateforme a été pensée pour une entrepreneuse seule, pas pour une équipe.
**Univers visuel** : une carte 3D France ↔ Vietnam, une route lumineuse Toulouse ↔ Hanoï ↔ Haiphong ↔ Le Havre. Les écrans de l'espace d'Anna apparaissent en panneaux lumineux autour d'elle. Fond graphite, accents : vert d'eau (site), violet (IA), orange (automatisations), rouge CNL (#C0392B) en touche. Pas de robots.

## Ce que fait la plateforme (relevé dans l'espace admin)
- **Vitrine** : site en trois langues (FR · EN · VI), blog, formulaire de devis, **chatbot IA** sur la documentation métier.
- **Accueil d'Anna** : actions urgentes, devis en cours, paiements attendus, chiffre d'affaires du mois.
- **Boîte mail avec analyse IA** : chaque message est analysé ; réponse proposée par l'IA, ajustable d'un mot (« plus court », « plus formel ») ou **à la voix** (dictée).
- **Demandes** : chaque projet client (entreprise, secteur) associé aux fournisseurs.
- **Devis** : prestations, total HT/TTC, incoterms, conditions de paiement, notes internes, envoi au client.
- **Factures** : suivi, retards, **relance du client** en un clic.
- **Fournisseurs** : fiches usines (production, MOQ, langues vietnamien · anglais · chinois, notes terrain), **notation de chaque mission**.
- **Livraisons** : transport Haiphong → Le Havre, transitaire, incoterm, numéro de suivi, documents, statut.
- **Budget IA** : coût de l'IA suivi chaque mois, alerte avant la limite.
- **Automatisations n8n** : analyse des demandes, contenus, relances, newsletter…

## Script (voix off, ~200 mots)
1. Anna a fondé CNL Sourcing : elle ouvre aux PME françaises les portes des usines vietnamiennes, et elle négocie en vietnamien.
2. Seule, elle gère tout : clients, usines, devis, factures, transport. J'ai construit l'outil qui lui permet de tenir ce rythme.
3. Côté clients, un site en trois langues : français, anglais, vietnamien.
3 bis. Et un assistant IA qui répond tout de suite, jour et nuit : services, délais, douane, accord de libre-échange. Il s'appuie sur la documentation d'Anna, et oriente vers une demande de devis.
4. Chaque matin, son espace lui montre l'essentiel : actions urgentes, devis en cours, paiements attendus.
5. Sa boîte mail est analysée par l'IA. La réponse est déjà rédigée : elle l'ajuste d'un mot, ou à la voix.
6. Une demande arrive : elle l'associe aux bons fournisseurs, avec leurs fiches, leurs minimums de commande et ses notes de terrain.
7. Le devis se compose en quelques clics ; la facture suit, et la relance part toute seule si le paiement tarde.
8. Puis la marchandise quitte Haiphong pour Le Havre : transitaire, suivi, documents, tout est au même endroit.
9. Et chaque appel à l'IA est compté, avec une alerte avant de dépasser le budget du mois.
10. Moins d'administratif, plus de terrain. CNL Sourcing.

## Plans
| # | Temps | Image | Son |
|---|---|---|---|
| 0 | 0–4 s | Intro commune : « CNL SOURCING » métal, sous-titre « Une entreprise, un outil sur mesure » | impact, nappe |
| 1 | 4–11 s | Carte 3D de nuit ; Toulouse s'allume, la route file jusqu'à Hanoï ; la photo d'Anna apparaît, encadrée, au-dessus de Toulouse | whoosh, route qui file |
| 2 | 11–18 s | Autour d'elle, six panneaux sombres se dressent (clients, usines, devis, factures, transport, mails) et s'allument un à un | ticks |
| 3 | 18–23 s | Le site en écran 3D bascule FR → EN → VI | clics |
| 3 bis | 23–33 s | Plein cadre sur l'assistant : une PME demande « Paie-t-on des droits de douane ? » ; les fiches de la documentation d'Anna s'illuminent (services, EVFTA, délais) ; la réponse s'écrit « Souvent 0 % grâce à l'accord EVFTA… » puis un bouton « Demander un devis » s'allume et la demande part vers l'espace d'Anna | pops de messages, frappe, ding |
| 4 | 25–31 s | Tableau d'accueil : trois cartes « Actions urgentes », « Devis en cours », « Paiements attendus », compteurs qui montent | carillon doux |
| 5 | 31–40 s | Mail entrant ; scan violet « Analyse IA » ; brouillon qui s'écrit ; bouton « Plus formel » → texte qui se reformule ; onde vocale (dictée) | scan, frappe, onde |
| 6 | 40–49 s | Demande « Chaises en bois · 50 unités » ; trois fiches usines glissent (MOQ, langues, note terrain), un lien se tend vers la meilleure | whoosh courts |
| 7 | 49–58 s | Le devis s'assemble (lignes, total HT/TTC), part vers le client ; facture ; horloge « en retard » → relance orange automatique | papier, envoi, ding |
| 8 | 58–68 s | Plan large : un conteneur quitte Haiphong, la route traverse la carte jusqu'au Havre ; étiquette de suivi, documents qui s'empilent | vague grave, conteneur |
| 9 | 68–76 s | Jauge « Budget IA ce mois » qui se remplit, petit coût affiché sous chaque bulle, alerte jaune avant la limite | cliquetis |
| 10 | 76–90 s | Retour sur Anna, tous les panneaux autour d'elle forment une constellation ; carte de fin commune « CNL Sourcing · cnlsourcing.com » + signature | montée, impact final |

## Points à valider
- Validé : prénom « Anna » à l'écran, photo du site, « J'ai construit l'outil ».
- **Données affichées** : je n'utiliserai **que des données fictives** (aucune vraie demande, client ou facture). L'exemple des chaises en bois vient de l'anecdote publique de la page « À propos ».
- Il manque peut-être des fonctions que le code ne montre pas (ex. détail des 7 automatisations n8n) : complète si besoin.
