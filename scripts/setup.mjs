import {
  mkdirSync,
  copyFileSync,
  constants,
  writeFileSync,
  existsSync,
} from "node:fs";
import { randomInt } from "node:crypto";

mkdirSync("private/media", { recursive: true });
if (!existsSync("private/gift.json"))
  copyFileSync(
    "gift.example.json",
    "private/gift.json",
    constants.COPYFILE_EXCL,
  );
if (!existsSync("private/album.json"))
  writeFileSync("private/album.json", "[]\n", { flag: "wx" });
if (!existsSync("private/code.txt"))
  writeFileSync("private/code.txt", String(randomInt(10000)).padStart(4, "0"), {
    flag: "wx",
  });
console.log(
  "Contenu local prêt. Consulter private/code.txt pour les quatre chiffres.",
);
