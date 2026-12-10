"use client";

import { Play } from "lucide-react";
import { useState } from "react";

import type { Img, Video } from "@/lib/media";

// An image with the attribution its licence requires.
export function CreditedImage({
  image,
  className = "",
  imgClassName = "aspect-[16/9]",
}: {
  image: Img;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <figure className={className}>
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className={`w-full rounded-xl bg-muted object-cover ${imgClassName}`}
      />
      <figcaption className="mt-1.5 text-[10px] leading-4 text-muted-foreground">
        <a href={image.source} target="_blank" rel="noreferrer" className="hover:underline">
          Photo: {image.author}
        </a>
        {", "}
        {image.license.url ? (
          <a href={image.license.url} target="_blank" rel="noreferrer" className="hover:underline">
            {image.license.name}
          </a>
        ) : (
          image.license.name
        )}
        , via Wikimedia Commons
      </figcaption>
    </figure>
  );
}

// Click-to-load YouTube embed: shows only a thumbnail until clicked, so no YouTube
// scripts or cookies load on page view. Uses the privacy-enhanced nocookie domain.
export function YouTube({ video, className = "" }: { video: Video; className?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className={className}>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.title}`}
            className="group absolute inset-0"
          >
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="size-full object-cover transition group-hover:scale-[1.02]"
            />
            <span className="absolute inset-0 bg-black/25 transition group-hover:bg-black/15" />
            <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
              <Play className="ml-0.5 size-6 fill-current" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-sm">
        <span className="font-medium">{video.title}</span>
        <span className="text-muted-foreground"> · {video.channel}</span>
      </figcaption>
    </figure>
  );
}
