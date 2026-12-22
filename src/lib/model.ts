import type defaults from "../../gift.example.json";
export type Gift = typeof defaults & {
  retryHint?: string;
  albumReply?: string;
  secretWish?: string;
  capsuleIntro?: string;
  lastReply?: { button: string; answer: string; aside: string };
};
export type Memory = {
  id: string;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  note?: string;
  date?: string;
  order: number;
  focus?: [number, number];
  thumb?: string;
  hasAudio?: boolean;
};
export const scenes = [
  "voyage",
  "secret",
  "revelation",
  "album",
  "gateau",
  "etoiles",
  "amitie",
  "distance",
  "final",
] as const;
export type Scene = (typeof scenes)[number];
export type SceneProps = {
  gift: Gift;
  go: (scene: Scene) => void;
  reduced: boolean;
};
export type Contents = { gift: Gift; items: Memory[] };
