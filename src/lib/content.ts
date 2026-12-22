import "server-only";
import defaults from "../../gift.example.json";
import personal from "../../public/cadeau/gift.json";
import album from "../../public/cadeau/album.json";
import type { Gift, Memory } from "./model";

function media(name: string) {
  return name ? "/souvenir/" + encodeURIComponent(name) : "";
}

export const gift: Gift = {
  ...defaults,
  ...personal,
  voice: media(personal.voice),
  music: media(personal.music),
  signature: media(personal.signature),
};

export const memories = (album as Memory[])
  .map((item) => ({
    ...item,
    src: media(item.src),
    thumb: item.thumb ? media(item.thumb) : undefined,
  }))
  .sort((a, b) => a.order - b.order);
