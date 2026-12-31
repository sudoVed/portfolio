import React from "react";

const IMAGE_MAP = {
  robot: ["/assets/proj1.png", 1254, 1254, "/assets/proj1.webp"],
  chain: ["/assets/proj2.png", 1309, 1201, "/assets/proj2.webp"],
  football: ["/assets/proj-football.svg", 1000, 770],
  cnc: ["/assets/proj-cnc.svg", 1000, 770],
  stride: ["/assets/proj4.png", 1330, 1182, "/assets/proj4.webp"],
  chess: ["/assets/proj5.png", 897, 852],
};

export function ProjectVisual({ type }) {
  const [src, width, height, webp] = IMAGE_MAP[type] ?? ["/assets/projdefault.png", 1000, 770];
  return (
    <div className="project-visual" aria-hidden="true">
      {webp ? (
        <picture>
          <source srcSet={webp} type="image/webp" />
          <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />
        </picture>
      ) : (
        <img src={src} width={width} height={height} alt="" loading={type === "football" || type === "cnc" ? "eager" : "lazy"} decoding="async" />
      )}
    </div>
  );
}
