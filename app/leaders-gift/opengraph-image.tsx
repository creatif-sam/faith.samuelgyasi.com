import { ImageResponse } from "next/og";

// Link preview image for /leaders-gift (WhatsApp, Facebook, etc.), so the
// shared link shows the gift exchange instead of the site's default card.

export const alt = "Échange de cadeaux de Noël des leaders";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BLUE = "#546cfa";
const GOLD = "#f4c95d";

// Fixed "snow" positions so the image is the same on every render.
const SNOW = [
  [70, 60, 6], [210, 140, 4], [380, 40, 5], [520, 110, 3], [690, 50, 6], [860, 130, 4],
  [1010, 70, 5], [1130, 160, 3], [120, 520, 4], [300, 580, 6], [610, 560, 3], [780, 590, 5],
  [960, 540, 4], [1150, 470, 6], [40, 300, 3], [1170, 320, 4],
];

function GiftBox({ scale = 1, tilt = 0 }: { scale?: number; tilt?: number }) {
  const w = 260 * scale;
  const lidH = 62 * scale;
  const bodyH = 190 * scale;
  const ribbon = 34 * scale;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `rotate(${tilt}deg)` }}>
      {/* bow */}
      <div style={{ display: "flex", marginBottom: -8 * scale }}>
        <div
          style={{
            width: 70 * scale,
            height: 50 * scale,
            borderRadius: 40 * scale,
            border: `${12 * scale}px solid ${GOLD}`,
            transform: "rotate(-25deg)",
            marginRight: -6 * scale,
          }}
        />
        <div
          style={{
            width: 70 * scale,
            height: 50 * scale,
            borderRadius: 40 * scale,
            border: `${12 * scale}px solid ${GOLD}`,
            transform: "rotate(25deg)",
          }}
        />
      </div>
      {/* lid */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: w + 24 * scale,
          height: lidH,
          borderRadius: 14 * scale,
          background: "linear-gradient(180deg, #6f84ff 0%, #4a5fe6 100%)",
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        }}
      >
        <div style={{ width: ribbon, height: "100%", background: GOLD }} />
      </div>
      {/* body */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: w,
          height: bodyH,
          borderRadius: `0 0 ${16 * scale}px ${16 * scale}px`,
          background: `linear-gradient(180deg, ${BLUE} 0%, #3346c9 100%)`,
        }}
      >
        <div style={{ width: ribbon, height: "100%", background: GOLD }} />
      </div>
    </div>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(135deg, #090a14 0%, #141a3f 55%, #0b0c18 100%)",
          fontFamily: "sans-serif",
          color: "#f5f2ea",
        }}
      >
        {/* glow */}
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 110,
            width: 460,
            height: 460,
            borderRadius: 460,
            background: "radial-gradient(circle, rgba(84,108,250,.45) 0%, rgba(84,108,250,0) 70%)",
          }}
        />
        {SNOW.map(([x, y, r], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: r * 2,
              background: "rgba(255,255,255,.55)",
            }}
          />
        ))}

        {/* left: gifts */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", width: 530, paddingLeft: 30, paddingBottom: 110 }}>
          <div style={{ display: "flex", marginRight: -40, marginBottom: -4 }}>
            <GiftBox scale={0.55} tilt={-8} />
          </div>
          <GiftBox scale={1} />
          <div style={{ display: "flex", marginLeft: -40, marginBottom: -4 }}>
            <GiftBox scale={0.55} tilt={8} />
          </div>
        </div>

        {/* right: text */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 670,
            paddingLeft: 40,
            paddingRight: 60,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 24,
              letterSpacing: 6,
              color: GOLD,
              marginBottom: 22,
            }}
          >
            NOËL 2026 · LEADERS
          </div>
          <div style={{ display: "flex", fontSize: 68, lineHeight: 1.08, marginBottom: 28 }}>
            Échange de cadeaux de Noël
          </div>
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, color: "rgba(245,242,234,.75)", marginBottom: 36 }}>
            Tapez votre prénom, choisissez une boîte cadeau et découvrez en secret à qui vous offrirez un cadeau.
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "14px 30px",
                borderRadius: 16,
                background: BLUE,
                fontSize: 28,
                color: "#ffffff",
              }}
            >
              Tirer mon nom →
            </div>
            <div style={{ display: "flex", marginLeft: 24, fontSize: 24, color: "rgba(245,242,234,.55)" }}>
              Tirage secret
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
