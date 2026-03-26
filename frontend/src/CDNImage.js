import React from "react"

function CDNImage({ imageUrl, fit = "cover", radius = 0 }) {
  if (!imageUrl) return null

  const widths = [320, 480, 640, 768, 960, 1024, 1280, 1600]

  const buildUrl = (w) => `${imageUrl}?w=${w}`

  const srcSet = widths.map((w) => `${buildUrl(w)} ${w}w`).join(", ")

  return (
    <div
      style={{
        width: "80%",
        height: "800px",
        overflow: "hidden",
        borderRadius: radius,
        border: "1px solid #ccc",
        margin: "20px auto",
      }}
    >
      <img
        src={imageUrl}
        srcSet={srcSet}
        sizes="
          (max-width: 768px) 100vw,
          (max-width: 1200px) 50vw,
          1200px
        "
        loading="lazy"
        decoding="async"
        alt="CDN"
        style={{
          width: "100%",
          height: "100%",
          objectFit: fit,
          objectPosition: "center",
          display: "block",
        }}
      />
    </div>
  )
}

export default CDNImage