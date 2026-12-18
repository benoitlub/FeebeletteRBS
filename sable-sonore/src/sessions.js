// Documents and controls use the same preset metadata as the player.
const GUIDES={
 bowl:{
  label:'Bol de brume',icon:'bowl',duration:300,breath:'free',meta:'Bol chantant · 6 frappes',
  description:'Écoute le bol jusqu’au silence. Laisse venir la frappe suivante.',
  hint:'Une frappe toutes les 50 secondes.', options:{bowl:'Bol chantant'},
  evidence:'Modèle acoustique',
  study:'En 2023, 17 personnes ont écouté six frappes espacées de 50 secondes pendant un enregistrement EEG. La synthèse reprend le son principal à 482,61 Hz, le battement de 6,68 Hz et quatre composantes mesurées. Le timbre, les intensités et le déclin sont recréés. Les études sur les bols restent trop diverses pour garantir un effet précis.',
  refs:[['Mesures du bol · 2023','https://doi.org/10.3390/ijerph20126180'],['Revue systématique · 2025','https://pmc.ncbi.nlm.nih.gov/articles/PMC12385955/'],['Pratique des bols','https://britishacademyofsoundtherapy.com/top-5-sound-therapy-instruments/']]
 },
 hum:{
  label:'L’abeille',icon:'bee',duration:300,breath:'soft',meta:'Voix et souffle · 4 puis 6 s',
  description:'Inspire, puis expire sur un « mmm » confortable, bouche fermée. Ne force pas.',
  hint:'Sans forcer ni retenir ton souffle.',options:{hum:'Avec ton « mmm »',air:'Souffle seul'},
  evidence:'Pratique vocale guidée',
  study:'Deux études pilotes de 2025 et 2026, auprès de 16 puis 24 adultes, suggèrent que le ralentissement du souffle pourrait expliquer une part importante des variations du rythme cardiaque. La supériorité du bourdonnement reste incertaine. Le cycle 4 s + 6 s et les deux notes repères sont nos choix. La variante sans voix conserve les mêmes repères sonores.',
  refs:[['Respiration lente et voix · 2025','https://pubmed.ncbi.nlm.nih.gov/40482984/'],['Rôle du rythme · 2026','https://pubmed.ncbi.nlm.nih.gov/41686399/'],['Pratique vocale','https://britishacademyofsoundtherapy.com/the-healing-power-of-your-voice/']]
 },
 rose:{
  label:'Onde rose',icon:'duo',duration:300,breath:'free',meta:'Binaural · Écart de 6 Hz',
  description:'Au casque stéréo, laisse les deux notes se fondre dans le souffle du bruit rose.',
  hint:'Casque stéréo · 250 Hz à gauche, 244 Hz à droite.',options:{rose:'Binaural et bruit rose',bare:'Binaural seul',pink:'Bruit rose seul'},
  evidence:'Durée et fréquences étudiées',
  study:'En 2026, deux expériences en ligne (101 puis 118 participants) ont mesuré le calme et la concentration ressentis après cinq minutes. Les résultats étaient favorables au battement de 6 Hz, avec ou sans bruit rose. Ce sont des évaluations subjectives. D’autres travaux donnent des résultats mitigés. Le dosage du bruit et les fondus sont propres à la Fée.',
  refs:[['Protocole bref · 2026','https://doi.org/10.1371/journal.pone.0335580'],['Autre protocole · 2025','https://pubmed.ncbi.nlm.nih.gov/41216069/'],['Synthèse de 13 essais · 2026','https://www.sciencedirect.com/science/article/pii/S155083072600159X']]
 },
 spring:{
  label:'Source de Rotas',icon:'water',duration:240,breath:'free',meta:'Eau et chants d’oiseaux',
  description:'Écoute l’eau, suis un oiseau au loin, puis reviens au murmure de la source.',
  hint:'Haut-parleur ou casque, à faible volume.',options:{spring:'Eau et oiseaux',water:'Eau seule'},
  evidence:'Paysage sonore recréé',
  study:'Une expérience de 2010 auprès de 40 personnes comparait quatre minutes de fontaine et d’oiseaux à des bruits ambiants. La récupération de la conductance cutanée paraissait plus rapide, surtout face au bruit fort. Une autre étude a utilisé six minutes de chants d’oiseaux. Ici l’eau et les oiseaux sont synthétiques. La variante eau seule sert de comparaison personnelle.',
  refs:[['Eau et oiseaux · 2010','https://doi.org/10.3390/ijerph7031036'],['Chants d’oiseaux · 2022','https://doi.org/10.1038/s41598-022-20841-0'],['Revue des sons naturels · 2024','https://pubmed.ncbi.nlm.nih.gov/39285764/']]
 },
 piano:{
  label:'Piano des marées',icon:'piano',duration:300,breath:'free',meta:'Piano · Pulsation à 6,67 Hz',
  description:'Suis la mélodie. Une pulsation discrète accompagne les notes du piano.',
  hint:'Battement monaural · Casque facultatif.',options:{piano:'Avec battement',keys:'Piano seul'},
  evidence:'Adaptation courte et expérimentale',
  study:'En novembre 2026, deux expériences (207 puis 259 personnes) ont comparé de la musique avec ou sans battements monauraux pendant 25 minutes. Dans la première, des battements trop présents donnaient de moins bons résultats que la musique seule. Cette pièce originale reprend le tempo de 100 pulsations par minute et un écart de 6,67 Hz. Son mixage et sa durée de cinq minutes n’ont pas été testés dans ces études.',
  refs:[['Musique avec ou sans battements · 2026','https://doi.org/10.3389/fnhum.2026.1980343'],['Travaux précédents · 2025','https://pmc.ncbi.nlm.nih.gov/articles/PMC12213757/'],['Exemple de pratique · Battements','https://insighttimer.com/thinkrootenergy/about']]
 }
};
const ALTERNATES={
 air:{label:'Souffle seul',meta:'Respiration · 4 puis 6 s',description:'Suis les deux notes en respirant, sans fredonner. Garde le même rythme.'},
 bare:{label:'Onde nue',meta:'Binaural seul · Écart de 6 Hz',description:'Écoute les deux sons au casque stéréo, cette fois sans le bruit rose.'},
 pink:{label:'Bruit rose',meta:'Souffle sonore continu',description:'Écoute la texture seule. Compare ton ressenti à celui d’Onde rose lors d’une autre séance.',hint:'Sans battement binaural.'},
 water:{label:'Eau seule',meta:'Source sans oiseaux',description:'Suis les variations de l’eau, sans les oiseaux. Observe ce que tu préfères.'},
 keys:{label:'Piano seul',meta:'Piano · Sans battement ajouté',description:'Retrouve la même mélodie sans la pulsation ajoutée. Compare à volume confortable.',hint:'Haut-parleur ou casque.'}
};
for(const [group,guide] of Object.entries(GUIDES)){
 for(const key of Object.keys(guide.options))SOUNDS[key]={...guide,...ALTERNATES[key],group};
}
