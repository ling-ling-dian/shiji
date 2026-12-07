"use client";

import { useState } from "react";

const extensions = ["png", "jpg", "jpeg", "webp"];

export function PlantPhoto({ name, className = "" }: { name: string; className?: string }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`photo-fallback ${className}`} aria-hidden="true">
        <Leaf />
      </span>
    );
  }
  const src = name.includes(".") ? `/media/${name}` : `/media/${name}.${extensions[index]}`;
  return (
    // User-supplied plant photos live in assets/ and are served by /media.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={src}
      alt=""
      onError={() => {
        if (!name.includes(".") && index < extensions.length - 1) setIndex(index + 1);
        else setFailed(true);
      }}
    />
  );
}

function Leaf() {
  return (
    <svg viewBox="0 0 64 64" className="leaf">
      <path d="M32 54c0-16 8-26 22-32-8 18-14 26-22 32Z" />
      <path d="M32 54C32 34 22 18 8 12c6 18 14 30 24 42Z" />
      <path d="M32 54V24" />
    </svg>
  );
}
