import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

/**
 * Privacy-safe abstract constellation social preview image (never exposes personal media).
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 25%, #16294b 0%, #091224 58%, #050a14 100%)",
          color: "#fbf6ee",
          padding: "48px",
        }}
      >
        {/* Four abstract constellation stars */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "44px",
            marginBottom: "38px",
          }}
        >
          {["#d9825b", "#4f94c4", "#e2ab55", "#9dc2e6"].map((c, idx) => (
            <div
              key={idx}
              style={{
                width: idx === 3 ? "22px" : "18px",
                height: idx === 3 ? "22px" : "18px",
                borderRadius: "9999px",
                backgroundColor: c,
                boxShadow: `0 0 28px ${c}`,
              }}
            />
          ))}
        </div>

        <div
          style={{
            fontSize: "20px",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: "#e2ab55",
            marginBottom: "18px",
          }}
        >
          Private Memory Keepsake
        </div>

        <div
          style={{
            fontSize: "52px",
            fontWeight: 600,
            letterSpacing: "0.03em",
            lineHeight: 1.15,
            textAlign: "center",
          }}
        >
          A Birthday Written in the Stars
        </div>

        <div
          style={{
            fontSize: "26px",
            color: "#dce6f5",
            marginTop: "18px",
          }}
        >
          Four Chapters Across Tunis & Sfax
        </div>
      </div>
    ),
    size
  );
}
