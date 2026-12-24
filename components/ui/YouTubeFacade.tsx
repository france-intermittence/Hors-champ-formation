"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

interface YouTubeFacadeProps {
  videoId: string;
  title: string;
  poster: string;
  sizes: string;
}

/** Affiche une image ; la vidéo YouTube (youtube-nocookie) ne se charge qu'au clic. */
export default function YouTubeFacade({ videoId, title, poster, sizes }: YouTubeFacadeProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden border border-canvas/15 bg-ink-deep">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          data-track="video-mal-barre"
          aria-label={`Lire la vidéo : ${title}`}
          className="group absolute inset-0"
        >
          <Image src={poster} alt="" fill sizes={sizes} className="object-cover transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" />
          <span className="absolute inset-0 bg-ink-deep/30 transition-colors group-hover:bg-ink-deep/10" aria-hidden />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-canvas text-ink transition-transform group-hover:scale-110">
            <Play className="ml-1 h-6 w-6" fill="currentColor" aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}
