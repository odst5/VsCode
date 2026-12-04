/* =========================================================
   1. TYPOGRAPHIE ALÉATOIRE
   ========================================================= */

// Chaque police est associée à quelques mots qui vont bien avec son caractère.
// Chaque ligne correspond à une police, son nom (il doit exister
// dans le lien Google Fonts de index.html), sa graisse min/max et ses mots assiciés .
// Toutes ces polices ont une graisse minimale très fine (100 ou 200).
const polices = [
  { nom: "Fraunces",            type: "serif",      min: 100, max: 900, mots: ["Nectar", "Brioche", "Douceur", "Gourmand", "Sirop"] },
  { nom: "Roboto Serif",        type: "serif",      min: 100, max: 900, mots: ["Journal", "Chapitre", "Gazette", "Courrier"] },
  { nom: "Inter",               type: "sans-serif", min: 100, max: 900, mots: ["Silence", "Minimal", "Essentiel", "Neutre"] },
  { nom: "Unbounded",           type: "sans-serif", min: 200, max: 900, majuscules: true, mots: ["Fusée", "Turbo", "Galaxie", "Cosmos", "Futur"] },
  { nom: "Outfit",              type: "sans-serif", min: 100, max: 900, mots: ["Souffle", "Horizon", "Lumière", "Aurore"] },
  { nom: "JetBrains Mono",      type: "monospace",  min: 100, max: 800, mots: ["Binaire", "Terminal", "Algorithme", "Console"] },
  { nom: "Bricolage Grotesque", type: "sans-serif", min: 200, max: 800, mots: ["Atelier", "Bricolage", "Collage", "Maquette"] },
  { nom: "Sora",                type: "sans-serif", min: 100, max: 800, mots: ["Signal", "Orbite", "Matrice", "Vecteur"] },
  { nom: "Josefin Sans",        type: "sans-serif", min: 100, max: 700, mots: ["Élégance", "Soirée", "Mousseline", "Velours"] },
  { nom: "Big Shoulders Display", type: "sans-serif", min: 100, max: 900, majuscules: true, mots: ["Chantier", "Industrie", "Manifeste", "Acier"] },
  { nom: "Epilogue",            type: "sans-serif", min: 100, max: 900, mots: ["Édition", "Manchette", "Affiche", "Colonne"] },
  { nom: "Lexend",              type: "sans-serif", min: 100, max: 900, mots: ["Lecture", "Clarté", "Lisible", "Syllabe"] }
];

// Réglages des graisses extrêmes (la position du curseur de graisse va de 0 à 1)
const SEUIL_FIN = 0.2;     // en dessous : on grignote les lettres (traits de quelques pixels)
const SEUIL_GRAS = 0.6;    // au-dessus : on épaissit le contour des lettres
const EROSION_MAX = 0.005; // grignotage maximal, en em (rayon d'érosion)
const CONTOUR_MAX = 0.12;  // épaisseur maximale du contour, en em
const ETIREMENT_MAX = 4;   // étirement maximal : à ±100, le mot est multiplié (ou divisé) par ce facteur

const $ = (id) => document.getElementById(id);

// Le mot affiché
const mot = $("mot");                              // le grand mot (le titre <h1>)
const zone = document.querySelector(".zone-mot");  // la zone qui contient le mot : sert à connaître la largeur disponible
const legende = $("legende");                      // le petit texte sous le mot ("Police : NomDeLaPolice")
const boutonRender = $("render");                  // le texte cliquable "Render", à droite du nom de la police (export PNG)
 
// Les réglages que l'utilisateur manipule (curseurs et case à cocher)
const graisse = $("graisse");
const espacement = $("espacement");
const taille = $("taille");
const etirementH = $("etirement-h");
const etirementV = $("etirement-v");
const italique = $("italique");
 
// Les petites valeurs affichées à côté des curseurs (le texte est mis à jour par la fonction appliquer)
const valGraisse = $("val-graisse");
const valEspacement = $("val-espacement");
const valTaille = $("val-taille");
const valEtirementH = $("val-etirement-h");
const valEtirementV = $("val-etirement-v");
 
// Filtre d'érosion (défini dans index.html) : amincit les lettres sans faire apparaître, en évitant les chevauchements du tracé de la police
const erosion = $("erosion");
 
function auHasard(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}
 
function entreDeux(min, max) {
  return min + Math.random() * (max - min);
}

// Pour éviter de tirer deux fois de suite la même police, cette fonction mémorise la dernière police dans le localStorage du navigateur
// Puis elle tire au hasard une police différente de la dernière utilisée
let derniere = null;
try { derniere = localStorage.getItem("derniere-police"); } catch (e) {}
const police = auHasard(polices.filter((p) => p.nom !== derniere));
try { localStorage.setItem("derniere-police", police.nom); } catch (e) {}

// Réglage d'un curseur (valeur de départ tirée au hasard). Ainsi qu'un double-clic qui permet de remettre la valeur de départ.
function regler(curseur, min, max, step, valeur) {
  Object.assign(curseur, { min, max, step, value: valeur });
  const depart = curseur.value;
  curseur.addEventListener("dblclick", () => {
    curseur.value = depart;
    appliquer();
  });
}

// Graisse : 0 = le plus fin possible, 100 = le plus gras possible
regler(graisse, 0, 100, 1, Math.round(entreDeux(15, 85)));

// Espacement : -0.1 = lettres presque superposées, 0.8 = lettres très écartées
regler(espacement, -0.1, 0.8, 0.005,
  (police.majuscules ? entreDeux(0.02, 0.15) : entreDeux(-0.03, 0.08)).toFixed(3));

// Taille : en % de la taille maximale (= largeur de l'écran)
regler(taille, 5, 100, 1, 35);

// Étirement horizontal et vertical : de -100 à +100, position 0 (aucun étirement) à l'ouverture
regler(etirementH, -100, 100, 1, 0);
regler(etirementV, -100, 100, 1, 0);

// Application de la police et du mot
mot.textContent = auHasard(police.mots);
mot.style.fontFamily = `"${police.nom}", ${police.type}`;
mot.style.textTransform = police.majuscules ? "uppercase" : "none";
legende.textContent = "Police : " + police.nom;

// Applique la graisse et l'espacement au mot
function styleTexte(poids, espace) {
  mot.style.fontWeight = poids;
  mot.style.letterSpacing = espace + "em";
  mot.style.textIndent = espace + "em"; // recentre le mot malgré l'espace ajouté après la dernière lettre
}

// Mesure la largeur du mot pour une graisse et un espacement donnés (à 100 px de haut)
function largeurPour(poids, espace) {
  mot.style.transform = "none"; // on mesure sans étirement (il est réappliqué ensuite par "appliquer")
  mot.style.fontSize = "100px";
  styleTexte(poids, espace);
  return mot.getBoundingClientRect().width;
}

// Calcule la taille du texte : Empêche le retour à la ligne et permet au curseur de taille d'agir sur toute sa course.
// La taille ne dépend ni de la graisse ni de l'espacement : les lettres gardent leur taille quand on épaissit ou qu'on espace le mot.
// Les lettres des extrémités sortent simplement de l'écran par les côtés.
function calculerTaille() {
  if (!mot.textContent.trim()) return;

  // Largeur disponible = celle de la zone du mot (donc l'écran moins les marges définies dans style.css)
  const largeurDispo = zone.clientWidth;

  // Taille de référence (= 100 %) : le mot remplit l'écran avec une graisse normale et sans espacement
  const poidsRef = Math.min(Math.max(400, police.min), police.max);
  const tailleRef = (100 * largeurDispo) / (largeurPour(poidsRef, 0) || 1);

  mot.style.fontSize = (taille.value / 100) * tailleRef + "px";
}

// Ces trois fonctions donnent les réglages "extrêmes" du mot. Elles sont utilisées à la fois par l'écran
// (fonction appliquer) et par l'export PNG (section 4), pour que l'image soit identique à ce qu'on voit.

// Épaisseur du contour (en em) pour une position t du curseur de graisse (0 à 1) : 0 = pas de contour
function contourPour(t) {
  return t > SEUIL_GRAS ? ((t - SEUIL_GRAS) / (1 - SEUIL_GRAS)) ** 1.5 * CONTOUR_MAX : 0;
}

// Rayon de l'érosion (en em) pour une position t du curseur de graisse (0 à 1) : 0 = pas d'érosion
function erosionPour(t) {
  return t < SEUIL_FIN ? ((SEUIL_FIN - t) / SEUIL_FIN) * EROSION_MAX : 0;
}

// Facteur d'étirement d'un curseur d'étirement : -100 = divisé par ETIREMENT_MAX, 0 = 1 (aucun), +100 = multiplié par ETIREMENT_MAX
function echelleEtirement(curseur) {
  return ETIREMENT_MAX ** (curseur.value / 100);
}

// Affiche un "+" devant les valeurs positives (ex. : +25)
function avecSigne(valeur) {
  return (valeur > 0 ? "+" : "") + valeur;
}

function appliquer() {
  const t = graisse.value / 100;
  const poids = police.min + t * (police.max - police.min);
  const espace = Number(espacement.value);

  // Graisse extrême : au-delà de la graisse maximale de la police, on épaissit le contour des lettres.
  const contour = contourPour(t);
  mot.style.webkitTextStroke = contour > 0 ? contour + "em var(--noir)" : "0";

  // Italique (décoché = texte normal)
  mot.style.fontStyle = italique.checked ? "italic" : "normal";

  calculerTaille();
  // Après la mesure, on remet la graisse et l'espacement réels
  styleTexte(poids, espace);

  // Étirement : -100 = mot divisé par ETIREMENT_MAX, 0 = taille normale, +100 = mot multiplié par ETIREMENT_MAX.
  // Le mot est étiré depuis son centre et peut sortir de l'écran sur les côtés.
  mot.style.transform = `scale(${echelleEtirement(etirementH)}, ${echelleEtirement(etirementV)})`;

  // À l'autre bout, on grignote un peu les lettres pour obtenir des traits de quelques pixels
  // seulement. L'érosion s'applique sur le rendu final, ce qui évite les trous blancs aux endroits où les tracés de la police se chevauchent.
  const rayon = erosionPour(t) * parseFloat(mot.style.fontSize);
  erosion.setAttribute("radius", rayon || 0);
  mot.style.filter = rayon > 0 ? "url(#grignote)" : "none";

  valGraisse.textContent = graisse.value;
  valEspacement.textContent = espace.toFixed(2) + " em";
  valTaille.textContent = taille.value + " %";
  valEtirementH.textContent = avecSigne(etirementH.value);
  valEtirementV.textContent = avecSigne(etirementV.value);
}

[graisse, espacement, taille, etirementH, etirementV, italique].forEach((reglage) => {
  reglage.addEventListener("input", appliquer);
});
window.addEventListener("resize", appliquer);
mot.addEventListener("input", appliquer);
appliquer();

// Entrée = pas de saut de ligne ; le texte collé est toujours du texte simple
mot.addEventListener("keydown", (event) => {
  if (event.key === "Enter") event.preventDefault();
});
mot.addEventListener("paste", (event) => {
  event.preventDefault();
  const texte = (event.clipboardData.getData("text") || "").replace(/\s+/g, " ");
  document.execCommand("insertText", false, texte);
});

// On affiche le mot une fois la police chargée (évite un flash de police par défaut)
const afficher = () => {
  appliquer(); // on recalcule la taille avec la vraie police
  mot.classList.add("pret");
};
Promise.race([
  document.fonts.load(`400 1em "${police.nom}"`, mot.textContent),
  new Promise((resolve) => setTimeout(resolve, 1500))
]).then(afficher, afficher);


/* =========================================================
   2. HALO QUI SUIT LA SOURIS
   ========================================================= */
// Le halo suit la souris, mais on ne calcule sa position qu'une fois par image affichée (mouvement fluide)
const HORS_ECRAN = -999;
let sourisX = HORS_ECRAN;
let sourisY = HORS_ECRAN;
let enAttente = false;

// Met à jour la position du halo (appelée par requestAnimationFrame)
function mettreAJourHalo() {
  document.body.style.setProperty("--x", sourisX + "px");
  document.body.style.setProperty("--y", sourisY + "px");
  enAttente = false;
}

// Déplace le halo à la position (x, y) de la souris
function deplacerHalo(x, y) {
  sourisX = x;
  sourisY = y;
  // Un seul calcul par image affichée : mouvement fluide
  if (!enAttente) {
    enAttente = true;
    requestAnimationFrame(mettreAJourHalo);
  }
}

document.addEventListener("mousemove", (event) => deplacerHalo(event.clientX, event.clientY));

// Quand la souris quitte la page, on cache le halo
document.addEventListener("mouseleave", () => deplacerHalo(HORS_ECRAN, HORS_ECRAN));


/* =========================================================
   3. SONS
   ========================================================= */

const VOLUME_TOC = 0.1;   // volume du "poc" de la case italique, de 0 à 1
const VOLUME_CLIC = 0.02; // volume du petit clic des curseurs, de 0 à 1
const CRANS = 20;         // nombre de clics par curseur

// Les sons sont synthétisés (aucun fichier). Le navigateur n'autorise le son qu'après une action de l'utilisateur
// Le moteur audio est donc créé au premier son, qui suit toujours un clic ou une touche.
let contexteAudio = null;

function jouer(son) {
  const Contexte = window.AudioContext || window.webkitAudioContext;
  if (!contexteAudio && Contexte) contexteAudio = new Contexte();
  if (!contexteAudio) return;
  contexteAudio.resume().then(() => son(contexteAudio)).catch(() => {});
}

// Souffle très bref qui s'éteint tout de suite (utilisé par les deux sons)
function souffleBref(contexte, debut, duree, volume, sortie) {
  const longueur = Math.floor(contexte.sampleRate * duree);
  const bruit = contexte.createBuffer(1, longueur, contexte.sampleRate);
  const valeurs = bruit.getChannelData(0);
  for (let i = 0; i < longueur; i++) valeurs[i] = (Math.random() * 2 - 1) * (1 - i / longueur);
  const source = contexte.createBufferSource();
  const gain = contexte.createGain();
  source.buffer = bruit;
  gain.gain.value = volume;
  source.connect(gain).connect(sortie);
  source.start(debut);
}

// Note courte dont la hauteur descend vite, puis s'éteint (utilisée par les deux sons)
function noteCourte(contexte, debut, aigu, grave, duree, volume, sortie) {
  const note = contexte.createOscillator();
  const gain = contexte.createGain();
  note.frequency.setValueAtTime(aigu, debut);
  note.frequency.exponentialRampToValueAtTime(grave, debut + duree * 0.7);
  gain.gain.setValueAtTime(0, debut);
  gain.gain.linearRampToValueAtTime(volume, debut + 0.004); // démarrage très doux
  gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  note.connect(gain).connect(sortie);
  note.start(debut);
  note.stop(debut + duree + 0.01);
}

// Le "poc" feutré de la case italique, un peu différent à chaque fois
function jouerToc(contexte, debut = contexte.currentTime) {
  const variation = 0.95 + Math.random() * 0.1;

  // Filtre passe-bas : permet de rendre le son plus "feutré"
  const filtre = contexte.createBiquadFilter();
  filtre.type = "lowpass";
  filtre.frequency.value = 500; // Moins d'aigu rend le son soit plus "feutré"
  filtre.connect(contexte.destination);

  noteCourte(contexte, debut, 330 * variation, 170 * variation, 0.14, VOLUME_TOC, filtre);
  souffleBref(contexte, debut, 0.02, VOLUME_TOC * 0.3, filtre); // le frottement de feutre
}

// "tic" de cran de molette
function jouerClic(contexte, debut = contexte.currentTime) {
  const variation = 0.95 + Math.random() * 0.1;

  // Deux filtres : l'un retire tout le grave, l'autre adoucit l'extrême aigu
  const filtreGrave = contexte.createBiquadFilter();
  filtreGrave.type = "highpass";
  filtreGrave.frequency.value = 3000; // Moins de grave rend le son soit plus "sec"
  const filtreAigu = contexte.createBiquadFilter();
  filtreAigu.type = "lowpass";
  filtreAigu.frequency.value = 5000; // Moins d'aigu rend le son soit moins "strident"
  filtreGrave.connect(filtreAigu).connect(contexte.destination);

  souffleBref(contexte, debut, 0.006, VOLUME_CLIC, filtreGrave);                                      // le contact du cran
  noteCourte(contexte, debut, 3600 * variation, 2800 * variation, 0.018, VOLUME_CLIC * 0.5, filtreGrave); // le petit ressort
}

// Case italique : le poc est joué quand on la coche et quand on la coche
italique.addEventListener("change", () => jouer(jouerToc));

// Curseurs : un petit clic à chaque cran franchi (CRANS crans sur toute la course, quelle que soit la vitesse)
[graisse, espacement, taille, etirementH, etirementV].forEach((curseur) => {
  const cran = () => Math.floor(((curseur.value - curseur.min) / (curseur.max - curseur.min)) * CRANS);
  let dernierCran = cran();

  curseur.addEventListener("input", () => {
    const cranActuel = cran();
    if (cranActuel !== dernierCran) {
      dernierCran = cranActuel;
      jouer(jouerClic);
    }
  });
  // Le double-clic remet le curseur à sa valeur de départ (sans clic) : on resynchronise le cran
  curseur.addEventListener("dblclick", () => { dernierCran = cran(); });
});


/* =========================================================
   4. EXPORT PNG (texte cliquable "Render")
   ========================================================= */

// Principe : on redessine le mot dans un <canvas> invisible avec exactement les mêmes réglages que ceux affichés
// (police, graisse, espacement, taille, étirements, italique, contour, érosion), puis on le télécharge en PNG.
// Le fond du canvas n'est jamais rempli : l'image est donc transparente.

const ECHELLE_EXPORT = 2;       // netteté du PNG : 2 = image deux fois plus grande que le mot affiché à l'écran
const MARGE_EXPORT = 0.04;      // marge transparente autour du mot, en em (1 em = la taille des lettres)
const PIXELS_MAX_EXPORT = 16e6; // limites des navigateurs : si l'image est trop grande, elle est automatiquement réduite
const COTE_MAX_EXPORT = 16384;

// Érosion : chaque pixel prend la transparence la plus forte parmi ses voisins (rayon rx en largeur, ry en hauteur).
// C'est la même opération que le filtre SVG "feMorphology" utilisé à l'écran pour amincir les lettres.
// "img" est l'image du canvas (ImageData) : elle est modifiée directement.
function eroderAlpha(img, rx, ry) {
  const { data, width: L, height: H } = img;
  const horizontale = new Uint8ClampedArray(L * H); // transparence après la première passe (horizontale)

  // Passe horizontale
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < L; x++) {
      if (data[(y * L + x) * 4 + 3] === 0) continue; // pixel déjà transparent : rien à faire (gain de temps)
      let mini = 255;
      const debut = Math.max(0, x - rx);
      const fin = Math.min(L - 1, x + rx);
      for (let i = debut; i <= fin; i++) mini = Math.min(mini, data[(y * L + i) * 4 + 3]);
      horizontale[y * L + x] = mini;
    }
  }

  // Passe verticale (le résultat est écrit dans l'image)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < L; x++) {
      if (horizontale[y * L + x] === 0) { data[(y * L + x) * 4 + 3] = 0; continue; }
      let mini = 255;
      const debut = Math.max(0, y - ry);
      const fin = Math.min(H - 1, y + ry);
      for (let j = debut; j <= fin; j++) mini = Math.min(mini, horizontale[j * L + x]);
      data[(y * L + x) * 4 + 3] = mini;
    }
  }
}

// Transforme un texte en morceau de nom de fichier : "Big Shoulders" -> "big-shoulders", "Élégance" -> "elegance"
function pourNomDeFichier(texte) {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function exporterPng() {
  // 1. On relit les réglages actuellement affichés à l'écran
  const texte = police.majuscules ? mot.textContent.toUpperCase() : mot.textContent;
  if (!texte.trim()) return;

  const t = graisse.value / 100;
  const px = parseFloat(mot.style.fontSize);                // taille des lettres à l'écran, en px
  const poids = Math.round(parseFloat(mot.style.fontWeight));
  const espace = Number(espacement.value) * px;             // espacement entre les lettres, en px
  const contour = contourPour(t) * px;                      // épaisseur du contour (graisse extrême), en px
  const sx = echelleEtirement(etirementH);                  // étirement horizontal
  const sy = echelleEtirement(etirementV);                  // étirement vertical
  const couleur = getComputedStyle(document.documentElement).getPropertyValue("--noir").trim();
  const fonte = `${italique.checked ? "italic " : ""}${poids} ${px}px "${police.nom}", ${police.type}`;

  // 2. Préparation du texte dans le canvas. Certains navigateurs ne savent pas espacer les lettres dans un canvas
  //    (propriété letterSpacing) : dans ce cas on place les lettres une par une (voir plus bas).
  const espacementNatif = "letterSpacing" in CanvasRenderingContext2D.prototype;
  const lettres = Array.from(texte);
  const preparer = (ctx) => {
    ctx.font = fonte;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if (espacementNatif) ctx.letterSpacing = espace + "px";
  };

  // Largeur du mot, espacement compris (en px, avant étirement)
  const mesure = document.createElement("canvas").getContext("2d");
  preparer(mesure);
  const largeurMot = mesure.measureText(texte).width + (espacementNatif ? 0 : lettres.length * espace);

  // 3. Taille de la zone de travail : le mot + une grande marge (pour l'italique, le contour...), étirée comme à l'écran.
  //    Si elle dépasse les limites des navigateurs, on réduit la netteté (echelle) juste ce qu'il faut.
  const demiLargeur = largeurMot / 2 + px;
  const demiHauteur = px * 1.2;
  const dimensions = (e) => [Math.ceil(2 * demiLargeur * sx * e), Math.ceil(2 * demiHauteur * sy * e)];
  let echelle = ECHELLE_EXPORT;
  let [L, H] = dimensions(echelle);
  const reduction = Math.min(1, Math.sqrt(PIXELS_MAX_EXPORT / (L * H)), COTE_MAX_EXPORT / L, COTE_MAX_EXPORT / H);
  if (reduction < 1) {
    echelle *= reduction;
    [L, H] = dimensions(echelle);
  }

  // 4. Dessin du mot (sans jamais remplir le fond : il reste transparent)
  const toile = document.createElement("canvas");
  toile.width = L;
  toile.height = H;
  const ctx = toile.getContext("2d", { willReadFrequently: true });
  ctx.translate(L / 2, H / 2);            // on dessine depuis le centre, comme l'étirement à l'écran
  ctx.scale(sx * echelle, sy * echelle);  // étirement + netteté
  preparer(ctx);
  ctx.fillStyle = couleur;
  ctx.strokeStyle = couleur;
  ctx.lineWidth = contour;
  ctx.miterLimit = 4;

  const x0 = -largeurMot / 2;
  if (espacementNatif) {
    ctx.fillText(texte, x0, 0);
    if (contour > 0) ctx.strokeText(texte, x0, 0);
  } else {
    // Lettre par lettre : la position de chacune = largeur du début du mot (qui garde le crénage) + espacements
    lettres.forEach((lettre, i) => {
      const x = x0 + mesure.measureText(lettres.slice(0, i).join("")).width + i * espace;
      ctx.fillText(lettre, x, 0);
      if (contour > 0) ctx.strokeText(lettre, x, 0);
    });
  }

  // 5. Érosion (graisse minimale) : le rayon est étiré comme le mot, puisque à l'écran l'étirement s'applique après l'érosion
  const rayonX = Math.round(erosionPour(t) * px * sx * echelle);
  const rayonY = Math.round(erosionPour(t) * px * sy * echelle);
  const img = ctx.getImageData(0, 0, L, H);
  if (rayonX > 0 || rayonY > 0) eroderAlpha(img, rayonX, rayonY);

  // 6. Recadrage : on cherche le plus petit rectangle qui contient toutes les lettres (pixels non transparents)
  const d = img.data;
  let x1 = L, y1 = H, x2 = -1, y2 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < L; x++) {
      if (d[(y * L + x) * 4 + 3] > 0) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      }
    }
  }
  if (x2 < 0) return; // rien n'a été dessiné

  ctx.putImageData(img, 0, 0); // on remet l'image (érodée) dans le canvas
  const marge = Math.round(MARGE_EXPORT * px * echelle);
  const w = x2 - x1 + 1;
  const h = y2 - y1 + 1;
  const sortie = document.createElement("canvas");
  sortie.width = w + 2 * marge;
  sortie.height = h + 2 * marge;
  sortie.getContext("2d").drawImage(toile, x1, y1, w, h, marge, marge, w, h);

  // 7. Téléchargement du fichier PNG (nom du fichier : ran-font-police-mot.png)
  sortie.toBlob((blob) => {
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(blob);
    lien.download = "ran-font-" + [police.nom, texte].map(pourNomDeFichier).filter(Boolean).join("-") + ".png";
    lien.click();
    setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
  }, "image/png");
}

// Un clic sur "Render" lance l'export
boutonRender.addEventListener("click", exporterPng);