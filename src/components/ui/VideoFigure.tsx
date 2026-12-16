import type { ProjectVideo } from '@/types/content';

/**
 * A produced video with its caption.
 *
 * Nothing but the poster loads until someone presses play: these are several
 * megabytes each, and most visitors will watch one or none.
 *
 * No <track>, because the videos carry no speech — sound effects only, with
 * their words already on screen. One with narration would need captions.
 */
export function VideoFigure({ video }: { video: ProjectVideo }) {
  return (
    <figure className="flex flex-col gap-2">
      <video
        controls
        playsInline
        preload="none"
        width={video.width}
        height={video.height}
        poster={video.poster}
        aria-label={video.title}
        className="border-glass-border h-auto w-full rounded-md border"
      >
        <source src={video.src} type="video/mp4" />
        Your browser cannot play this video.
      </video>
      <figcaption className="text-muted text-[12px] leading-relaxed">
        <span className="text-secondary font-medium">{video.title}.</span> {video.caption}
      </figcaption>
    </figure>
  );
}
