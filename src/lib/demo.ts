import type { Memory } from "./model";
const titles = [
  "La dernière voile",
  "Au bord du ciel",
  "Le phare",
  "Entre deux rives",
  "Les nuits d’été",
  "Le retour au port",
];
export function illustrations(n: number): Memory[] {
  return Array.from({ length: n }, (_, i) => ({
    id: "dessin-" + i,
    order: i,
    src: "/dessin/" + i,
    alt: "Littoral méditerranéen illustré, " + titles[i % 6],
    title: titles[i % 6],
  }));
}
