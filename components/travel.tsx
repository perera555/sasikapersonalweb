import Image from "next/image";
import type { Media, Place } from "@/lib/default-content";

function MediaItem({ m, place }: { m: Media; place: string }) {
  const frame = "aspect-[4/3] w-full rounded-xl bg-accent-soft";
  return (
    <figure className="rounded-2xl border border-border bg-surface p-2 depth">
      {m.kind === "photo" && (
        <a href={m.src} target="_blank" rel="noopener" className={`relative block overflow-hidden ${frame}`}>
          <Image
            src={m.src}
            alt={`${m.caption}, ${place}`}
            fill
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
        </a>
      )}
      {m.kind === "video" && (
        <video src={m.src} controls playsInline preload="metadata" aria-label={`${m.caption}, ${place}`} className={`object-contain ${frame}`} />
      )}
      {m.kind === "youtube" && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${m.src}`}
          title={`${m.caption}, ${place}`}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          className={frame}
        />
      )}
      <figcaption className="px-2 pt-2.5 pb-1 text-sm text-muted">{m.caption}</figcaption>
    </figure>
  );
}

export function TravelGallery({ places, limit }: { places: Place[]; limit?: number }) {
  return (
    <div className="space-y-14">
      {places.map((p) => (
        <section key={p.name} aria-label={p.name}>
          <h3 className="font-display text-2xl font-semibold tracking-tight">{p.name}</h3>
          {p.note && <p className="mt-1 text-muted">{p.note}</p>}
          {p.media.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {p.media.slice(0, limit).map((m) => (
                <MediaItem key={m.src} m={m} place={p.name} />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-border px-5 py-8 text-sm text-muted">Photos and videos coming soon.</p>
          )}
        </section>
      ))}
    </div>
  );
}
