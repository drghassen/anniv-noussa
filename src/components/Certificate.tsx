import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import type { Gift } from "@/lib/model";

// The preview and the download share the same self-contained drawing.
// Only the opened gift supplies the name, dedication and signature.
export default function Certificate({ gift }: { gift: Gift }) {
  const ref = useRef<SVGSVGElement>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    const award = ref.current!;
    award.closest("dialog")?.scrollTo(0, 0);
    award.focus({ preventScroll: true });
  }, []);
  async function save() {
    fail(false);
    const xml = new XMLSerializer().serializeToString(ref.current!);
    const url = URL.createObjectURL(
      new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
    );
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 2200;
      canvas.height = 1550;
      canvas.getContext("2d")!.drawImage(image, 0, 0, 2200, 1550);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw Error();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "diplome-amitie.png";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } catch {
      fail(true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return (
    <div className="award">
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1100 775"
        width="1100"
        height="775"
        tabIndex={-1}
        role="img"
        aria-label={`Diplôme exceptionnel d’amitié de ${gift.recipient}. ${gift.motto}. ${gift.certificate} ${gift.certificateSign}, ${gift.sender}.`}
      >
        <defs>
          <radialGradient id="cotton">
            <stop stopColor="#fffdf3" />
            <stop offset=".77" stopColor="#fff3d9" />
            <stop offset="1" stopColor="#efd5a5" />
          </radialGradient>
          <linearGradient id="foil" x2=".73" y2=".9">
            <stop stopColor="#7b4123" />
            <stop offset=".33" stopColor="#d8a44c" />
            <stop offset=".58" stopColor="#905023" />
            <stop offset="1" stopColor="#ce9a43" />
          </linearGradient>
          <radialGradient id="waxN" cx=".32" cy=".26" r=".85">
            <stop stopColor="#b9482b" />
            <stop offset="1" stopColor="#571518" />
          </radialGradient>
        </defs>
        <rect width="1100" height="775" fill="#0e2c41" />
        <rect
          x="14"
          y="14"
          width="1072"
          height="747"
          fill="url(#cotton)"
          stroke="#d4ac61"
          strokeWidth="3"
        />
        <g fill="none" stroke="url(#foil)">
          <path
            strokeWidth="2"
            d="M94 38H1006Q1006 94 1062 94V681Q1006 681 1006 737H94Q94 681 38 681V94Q94 94 94 38Z"
          />
          <path d="M99 45H1001Q1001 100 1055 100V675Q1001 675 1001 730H99Q99 675 45 675V100Q99 100 99 45Z" />
        </g>
        {[
          "",
          "translate(1100 0) scale(-1 1)",
          "translate(0 775) scale(1 -1)",
          "translate(1100 775) scale(-1 -1)",
        ].map((t) => (
          <g key={t} transform={t} stroke="#9b672d" fill="none" strokeWidth="2">
            <path d="M32 157V32H160M57 169V110L111 58H224M57 129V98L98 57H160M76 144V110L121 70H175" />
            {[
              [57, 169],
              [224, 58],
              [76, 144],
              [175, 70],
              [32, 157],
              [160, 32],
            ].map(([x, y]) => (
              <circle key={x + "-" + y} cx={x} cy={y} r="4" fill="#cda961" />
            ))}
            <path
              d="M38 38Q82 32 78 58Q73 73 58 58Q77 51 38 38M38 38Q32 82 58 78Q73 73 58 58Q51 77 38 38"
              fill="#976029"
            />
            <path
              d="M90 138Q154 142 155 83Q133 123 90 138Z"
              fill="#19435a"
              stroke="none"
            />
          </g>
        ))}
        <g textAnchor="middle" fontFamily="Georgia, serif" fill="#18384a">
          <path
            d="M550 59L556 82 578 88 556 94 550 117 544 94 522 88 544 82Z"
            fill="url(#foil)"
          />
          <path d="M338 88H505M595 88H762" stroke="#bd904a" />
          <text
            x="550"
            y="150"
            fontFamily="Arial, sans-serif"
            fontSize="18"
            letterSpacing="6"
            fill="#845024"
          >
            {gift.from.toUpperCase()} · {gift.to.toUpperCase()}
          </text>
          <text x="550" y="237" fontSize="66">
            Diplôme exceptionnel d’amitié
          </text>
          <text x="550" y="295" fontSize="29" fontStyle="italic">
            décerné à
          </text>
          <text
            x="550"
            y="397"
            fontSize={Math.min(99, 1420 / Math.max(gift.recipient.length, 1))}
            fill="#813523"
            fontStyle="italic"
          >
            {gift.recipient}
          </text>
          <path d="M264 426H836" stroke="#b38348" />
          <text
            x="550"
            y="485"
            fontSize={Math.min(42, 1420 / Math.max(1, gift.motto.length))}
            fontWeight="bold"
          >
            {gift.motto}
          </text>
          <text
            x="550"
            y="545"
            fontSize={Math.min(26, 1830 / Math.max(1, gift.certificate.length))}
            fontStyle="italic"
          >
            {gift.certificate}
          </text>
          <text x="383" y="625" fontSize="22" fill="#805120">
            {gift.certificateSign}
          </text>
          <text x="383" y="680" fontStyle="italic" fontSize="42">
            {gift.sender}
          </text>
          <g transform="translate(816,634)">
            <path
              d="M-11 27L-49 82 -20 76 -7 92 8 42 29 89 38 70 59 76 23 20Z"
              fill="#184965"
              stroke="#cea052"
              strokeWidth="3"
            />
            <circle
              r="62"
              fill="url(#waxN)"
              stroke="url(#foil)"
              strokeWidth="6"
            />
            <circle
              r="53"
              fill="none"
              stroke="#ffd787"
              strokeWidth="2"
              strokeDasharray="2 4"
            />
            <text y="24" fontSize="68" fill="#ffdc8b" fontWeight="bold">
              {gift.name.slice(0, 1).toUpperCase()}
            </text>
          </g>
        </g>
      </svg>
      <p className="awardWords">{gift.circuitNote}</p>
      <button className="action" onClick={save}>
        <Download size={19} />
        Télécharger mon diplôme
      </button>
      {error && (
        <p role="status">
          Le téléchargement a échoué. Tu peux réessayer ou faire une capture.
        </p>
      )}
    </div>
  );
}
