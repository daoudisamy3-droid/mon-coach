export type TypeSeance = 'A' | 'B' | 'C' | 'maison'
export type Groupe =
  | 'Haut des pecs' | 'Pecs' | 'Dos' | 'Triceps' | 'Biceps' | 'Cuisses' | 'Arrière des cuisses'
  | 'Mollets' | 'Épaules' | "Côté d'épaule" | "Arrière d'épaule" | 'Abdos'
export type Charge = 'haltere' | 'machine' | 'barre' | 'corps'

export interface Exercice {
  id: string
  nom: string
  groupe: Groupe
  lieu: 'salle' | 'maison'
  type: Charge
  /** Charge de reprise en kg ; null = à choisir à la première séance. */
  depart: number | null
  /** Pas d'augmentation en kg. */
  cran: number
  series: number
  /** Repos en secondes. */
  repos: number
  photo: string
  conseil: string
}

export interface ModeleSeance {
  nom: string
  detail: string
  exercices: string[]
  /** Exercices gardés dans la version 25 min. */
  court: string[]
}

const CRAN: Record<Charge, number> = { haltere: 2, machine: 5, barre: 5, corps: 0 }

type Saisie = Pick<Exercice, 'id' | 'nom' | 'groupe' | 'type' | 'repos' | 'photo' | 'conseil'> & Partial<Exercice>
const ex = (e: Saisie): Exercice => ({ lieu: 'salle', depart: null, cran: CRAN[e.type], series: 3, ...e })

const LISTE: Exercice[] = [
  // Séance A
  ex({ id: 'developpe-incline', nom: 'Développé incliné haltères', groupe: 'Haut des pecs', type: 'haltere', depart: 10, repos: 120, photo: 'Incline_Dumbbell_Press', conseil: 'Banc à 30°. Descends lentement, coudes un peu rentrés.' }),
  ex({ id: 'developpe-couche', nom: 'Développé couché haltères', groupe: 'Pecs', type: 'haltere', depart: 12, repos: 120, photo: 'Dumbbell_Bench_Press', conseil: 'Omoplates serrées contre le banc, pieds au sol.' }),
  ex({ id: 'tirage-large', nom: 'Tirage vertical prise large', groupe: 'Dos', type: 'machine', depart: 30, repos: 90, photo: 'Wide-Grip_Lat_Pulldown', conseil: 'Amène la barre en haut de la poitrine, tire avec les coudes.' }),
  ex({ id: 'rowing-assis', nom: 'Rowing assis', groupe: 'Dos', type: 'machine', repos: 90, photo: 'Seated_Cable_Rows', conseil: 'Dos droit, serre les omoplates une seconde.' }),
  ex({ id: 'triceps-poulie', nom: 'Triceps à la poulie', groupe: 'Triceps', type: 'machine', repos: 60, photo: 'Triceps_Pushdown', conseil: 'Coudes collés au corps, tends complètement les bras.' }),
  ex({ id: 'curl-incline', nom: 'Curl incliné', groupe: 'Biceps', type: 'haltere', depart: 6, repos: 60, photo: 'Incline_Dumbbell_Curl', conseil: 'Bras derrière le buste, sans balancer.' }),
  // Séance B
  ex({ id: 'presse', nom: 'Presse à cuisses', groupe: 'Cuisses', type: 'machine', repos: 120, photo: 'Leg_Press', conseil: 'Bas du dos collé au siège, ne verrouille pas les genoux.' }),
  ex({ id: 'souleve-roumain', nom: 'Soulevé de terre roumain', groupe: 'Arrière des cuisses', type: 'barre', repos: 120, photo: 'Romanian_Deadlift', conseil: 'Recule les fesses, dos plat, barre près des jambes.' }),
  ex({ id: 'leg-curl-assis', nom: 'Leg curl assis', groupe: 'Arrière des cuisses', type: 'machine', repos: 90, photo: 'Seated_Leg_Curl', conseil: 'Contrôle la remontée sur 2 à 3 secondes.' }),
  ex({ id: 'mollets-assis', nom: 'Mollets assis', groupe: 'Mollets', type: 'machine', repos: 60, photo: 'Seated_Calf_Raise', conseil: 'Étire bien en bas, marque une pause en haut.' }),
  ex({ id: 'elevations-laterales', nom: 'Élévations latérales', groupe: "Côté d'épaule", type: 'haltere', repos: 60, photo: 'Side_Lateral_Raise', conseil: "Monte à hauteur d'épaule, sans élan." }),
  ex({ id: 'crunch-machine', nom: 'Crunch machine', groupe: 'Abdos', type: 'machine', depart: 10, cran: 2.5, repos: 60, photo: 'Ab_Crunch_Machine', conseil: 'Enroule le buste, souffle en descendant.' }),
  // Séance C
  ex({ id: 'ecartes-poulie', nom: 'Écartés à la poulie', groupe: 'Pecs', type: 'machine', repos: 60, photo: 'Cable_Crossover', conseil: 'Coudes légèrement pliés, serre les pecs au centre.' }),
  ex({ id: 'developpe-militaire', nom: 'Développé militaire haltères', groupe: 'Épaules', type: 'haltere', depart: 10, repos: 120, photo: 'Dumbbell_Shoulder_Press', conseil: 'Gaine les abdos, ne cambre pas.' }),
  ex({ id: 'tirage-serre', nom: 'Tirage vertical prise serrée', groupe: 'Dos', type: 'machine', depart: 30, repos: 90, photo: 'Close-Grip_Front_Lat_Pulldown', conseil: 'Poitrine sortie, coudes le long du corps.' }),
  ex({ id: 'reverse-pec-deck', nom: 'Reverse pec deck', groupe: "Arrière d'épaule", type: 'machine', depart: 40, repos: 60, photo: 'Reverse_Machine_Flyes', conseil: 'Ouvre les bras sans hausser les épaules.' }),
  ex({ id: 'curl-marteau', nom: 'Curl marteau', groupe: 'Biceps', type: 'haltere', depart: 8, repos: 60, photo: 'Hammer_Curls', conseil: 'Pouces vers le haut, coudes fixes.' }),
  ex({ id: 'french-press', nom: 'French press', groupe: 'Triceps', type: 'haltere', depart: 6, repos: 60, photo: 'Standing_Dumbbell_Triceps_Extension', conseil: 'Coudes vers le plafond, descends derrière la tête.' }),
  // Remplaçants en salle
  ex({ id: 'incline-machine', nom: 'Développé incliné machine', groupe: 'Haut des pecs', type: 'machine', repos: 120, photo: 'Leverage_Incline_Chest_Press', conseil: 'Poignées à hauteur du haut des pecs.' }),
  ex({ id: 'couche-machine', nom: 'Développé machine', groupe: 'Pecs', type: 'machine', repos: 90, photo: 'Machine_Bench_Press', conseil: 'Dos collé au dossier.' }),
  ex({ id: 'pec-deck', nom: 'Pec deck', groupe: 'Pecs', type: 'machine', repos: 60, photo: 'Butterfly', conseil: 'Serre une seconde au centre.' }),
  ex({ id: 'tirage-v', nom: 'Tirage vertical poignée V', groupe: 'Dos', type: 'machine', repos: 90, photo: 'V-Bar_Pulldown', conseil: 'Tire vers le haut de la poitrine.' }),
  ex({ id: 'rowing-machine', nom: 'Rowing machine', groupe: 'Dos', type: 'machine', repos: 90, photo: 'Leverage_Iso_Row', conseil: 'Buste collé au support.' }),
  ex({ id: 'rowing-haltere', nom: 'Rowing haltère à un bras', groupe: 'Dos', type: 'haltere', repos: 90, photo: 'One-Arm_Dumbbell_Row', conseil: 'Tire vers la hanche, dos plat.' }),
  ex({ id: 'triceps-corde', nom: 'Triceps à la corde', groupe: 'Triceps', type: 'machine', repos: 60, photo: 'Triceps_Pushdown_-_Rope_Attachment', conseil: 'Écarte la corde en bas.' }),
  ex({ id: 'curl-halteres', nom: 'Curl haltères', groupe: 'Biceps', type: 'haltere', repos: 60, photo: 'Dumbbell_Bicep_Curl', conseil: 'Coudes fixes, sans balancer.' }),
  ex({ id: 'curl-poulie', nom: 'Curl à la poulie', groupe: 'Biceps', type: 'machine', repos: 60, photo: 'Standing_Biceps_Cable_Curl', conseil: 'Garde la tension en bas.' }),
  ex({ id: 'hack-squat', nom: 'Hack squat', groupe: 'Cuisses', type: 'machine', repos: 120, photo: 'Hack_Squat', conseil: 'Dos plaqué, genoux dans l’axe des pieds.' }),
  ex({ id: 'leg-extension', nom: 'Leg extension', groupe: 'Cuisses', type: 'machine', repos: 90, photo: 'Leg_Extensions', conseil: 'Tends les jambes sans à-coup.' }),
  ex({ id: 'souleve-halteres', nom: 'Soulevé jambes tendues haltères', groupe: 'Arrière des cuisses', type: 'haltere', repos: 120, photo: 'Stiff-Legged_Dumbbell_Deadlift', conseil: 'Dos plat, genoux à peine pliés.' }),
  ex({ id: 'leg-curl-allonge', nom: 'Leg curl allongé', groupe: 'Arrière des cuisses', type: 'machine', repos: 90, photo: 'Lying_Leg_Curls', conseil: 'Hanches collées au banc.' }),
  ex({ id: 'mollets-debout', nom: 'Mollets debout', groupe: 'Mollets', type: 'machine', repos: 60, photo: 'Standing_Calf_Raises', conseil: 'Amplitude complète, sans rebond.' }),
  ex({ id: 'laterales-poulie', nom: 'Élévations latérales à la poulie', groupe: "Côté d'épaule", type: 'machine', cran: 2.5, repos: 60, photo: 'Cable_Seated_Lateral_Raise', conseil: 'Commence très léger.' }),
  ex({ id: 'crunch-poulie', nom: 'Crunch à la poulie', groupe: 'Abdos', type: 'machine', repos: 60, photo: 'Cable_Crunch', conseil: 'Enroule le dos, les hanches ne bougent pas.' }),
  ex({ id: 'militaire-machine', nom: 'Développé épaules machine', groupe: 'Épaules', type: 'machine', repos: 120, photo: 'Machine_Shoulder_Military_Press', conseil: 'Dos collé au dossier.' }),
  ex({ id: 'face-pull', nom: 'Face pull', groupe: "Arrière d'épaule", type: 'machine', repos: 60, photo: 'Face_Pull', conseil: 'Tire vers le visage, coudes hauts.' }),
  // Maison : identifiants distincts, donc historique séparé de la salle
  ex({ id: 'curl-alterne-maison', nom: 'Curl alterné', groupe: 'Biceps', lieu: 'maison', type: 'haltere', depart: 8, repos: 60, photo: 'Dumbbell_Alternate_Bicep_Curl', conseil: 'Lentement, un bras après l’autre.' }),
  ex({ id: 'marteau-maison', nom: 'Curl marteau', groupe: 'Biceps', lieu: 'maison', type: 'haltere', depart: 8, repos: 60, photo: 'Hammer_Curls', conseil: 'Pouces vers le haut, coudes fixes.' }),
  ex({ id: 'french-press-maison', nom: 'French press', groupe: 'Triceps', lieu: 'maison', type: 'haltere', depart: 8, repos: 60, photo: 'Standing_Dumbbell_Triceps_Extension', conseil: 'Coudes vers le plafond.' }),
  ex({ id: 'pompes-diamant', nom: 'Pompes diamant', groupe: 'Triceps', lieu: 'maison', type: 'corps', series: 2, repos: 60, photo: 'Push-Ups_-_Close_Triceps_Position', conseil: 'Mains rapprochées, autant que tu peux proprement.' }),
]

export const EXERCICES: Record<string, Exercice> = Object.fromEntries(LISTE.map((e) => [e.id, e]))

export const SEANCES: Record<TypeSeance, ModeleSeance> = {
  A: {
    nom: 'Haut du corps', detail: 'Pecs, dos, bras',
    exercices: ['developpe-incline', 'developpe-couche', 'tirage-large', 'rowing-assis', 'triceps-poulie', 'curl-incline'],
    court: ['developpe-incline', 'tirage-large', 'triceps-poulie'],
  },
  B: {
    nom: 'Jambes et épaules', detail: 'Cuisses, mollets, épaules, abdos',
    exercices: ['presse', 'souleve-roumain', 'leg-curl-assis', 'mollets-assis', 'elevations-laterales', 'crunch-machine'],
    court: ['presse', 'souleve-roumain', 'elevations-laterales'],
  },
  C: {
    nom: 'Haut du corps n°2', detail: 'Pecs, épaules, dos, bras',
    exercices: ['ecartes-poulie', 'developpe-militaire', 'tirage-serre', 'reverse-pec-deck', 'curl-marteau', 'french-press'],
    court: ['developpe-militaire', 'tirage-serre', 'curl-marteau'],
  },
  maison: {
    nom: 'Bras à la maison', detail: '20 min aux haltères',
    exercices: ['curl-alterne-maison', 'marteau-maison', 'french-press-maison', 'pompes-diamant'],
    court: [],
  },
}

export function remplacants(id: string): Exercice[] {
  const e = EXERCICES[id]
  return e ? LISTE.filter((r) => r.id !== id && r.groupe === e.groupe && r.lieu === e.lieu) : []
}
