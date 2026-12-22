import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

function data(name) {
  return JSON.parse(readFileSync("public/cadeau/" + name + ".json", "utf8"));
}

function media(file) {
  assert.match(file, /^[^./\\:][^/\\:]*\.(jpe?g|png|webp|avif|mp4|mp3|wav|m4a|ogg)$/i);
  const info = statSync("public/souvenir/" + file);
  assert.ok(info.isFile() && info.size > 0, file);
}

const { code } = data("code");
assert.match(code, /^\d{4}$/, "Le jeu attend quatre chiffres.");
const gift = data("gift");
for (const file of [gift.voice, gift.music, gift.signature]) {
  if (file) media(file);
}
const album = data("album");
const ids = new Set();
for (const item of album) {
  assert.ok(item.id && !ids.has(item.id), "Identifiant de souvenir absent ou répété.");
  assert.ok(item.alt?.trim() && Number.isFinite(item.order), item.id);
  ids.add(item.id);
  media(item.src);
  if (item.thumb) media(item.thumb);
}
console.log("Cadeau public prêt avec %d souvenirs.", album.length);
