// Link preview image for the Resources hub (/en/resources, /fr/resources).
import { ImageResponse } from "next/og";

const SECTIONS = {
  en: ["eBooks", "Book Reviews", "Audio", "Video", "Trainings"],
  fr: ["Livres", "Critiques", "Audio", "Vidéo", "Formations"],
};

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang") === "fr" ? "fr" : "en";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #080807 0%, #121634 60%, #080807 100%)",
          color: "#f5f3ef",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -140,
            bottom: -160,
            width: 560,
            height: 560,
            borderRadius: 560,
            background: "radial-gradient(circle, rgba(84,108,250,.32) 0%, rgba(84,108,250,0) 70%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 48, height: 3, background: "#546cfa" }} />
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#8c9cff" }}>
            {lang === "fr" ? "Samuel Kobina Gyasi · Bibliothèque" : "Samuel Kobina Gyasi · Library"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>
            {lang === "fr" ? "Les Ressources" : "The Resources"}
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#b9b4aa", marginTop: 22, maxWidth: 900 }}>
            {lang === "fr"
              ? "Livres, enseignements, messages et formations pour grandir dans la foi."
              : "Books, teachings, talks and courses to help you grow in faith."}
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {SECTIONS[lang].map((s) => (
            <div
              key={s}
              style={{
                display: "flex",
                fontSize: 22,
                padding: "10px 22px",
                borderRadius: 999,
                border: "1px solid rgba(140,156,255,.45)",
                color: "#c9d0ff",
                background: "rgba(84,108,250,.12)",
              }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
