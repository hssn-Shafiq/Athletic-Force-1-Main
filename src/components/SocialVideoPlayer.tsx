import { useRef, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { getSocialVideoSource } from '@/lib/socialVideo';

type SocialVideoPlayerProps = {
  videoUrl: string;
  title: string;
  poster?: string;
  className: string;
};

export function SocialVideoPlayer({ videoUrl, title, poster, className }: SocialVideoPlayerProps) {
  const source = getSocialVideoSource(videoUrl);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playError, setPlayError] = useState(false);

  if (!source) return null;

  const thumbnail = poster || source.thumbnailUrl;

  const startPlayback = async () => {
    setPlayError(false);
    if (source.provider !== 'file') {
      setIsPlaying(true);
      return;
    }

    const video = videoRef.current;
    if (!video) {
      setPlayError(true);
      return;
    }

    try {
      await video.play();
      setIsPlaying(true);
    } catch {
      setPlayError(true);
    }
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {thumbnail ? (
        <Image
          src={thumbnail}
          alt=""
          fill
          sizes="(min-width: 1024px) 220px, 180px"
          className={`object-cover ${isPlaying ? 'hidden' : ''}`}
        />
      ) : source.provider !== 'file' || playError ? (
        <div className={`absolute inset-0 bg-gradient-to-b from-slate-200 via-slate-300/70 to-slate-400/70 ${isPlaying ? 'hidden' : ''}`} />
      ) : null}

      {source.provider === 'file' ? (
        <video
          ref={videoRef}
          src={source.src}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={title}
          onLoadedMetadata={(event) => {
            if (!thumbnail && Number.isFinite(event.currentTarget.duration)) {
              event.currentTarget.currentTime = Math.min(0.1, event.currentTarget.duration);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => {
            setIsPlaying(false);
            setPlayError(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover ${isPlaying || (!thumbnail && !playError) ? '' : 'invisible'}`}
        />
      ) : isPlaying ? (
        <iframe
          src={source.src}
          title={`${title} (${source.provider})`}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      ) : source.provider === 'tiktok' && !thumbnail ? (
        <iframe
          src={source.previewSrc}
          title={`${title} (TikTok preview)`}
          allow="encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      ) : null}

      {!isPlaying && (
        <button
          type="button"
          onClick={() => void startPlayback()}
          aria-label={`Play ${title}`}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/85"
        >
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </button>
      )}
      {playError && (
        <span className="absolute bottom-3 left-2 right-2 z-20 text-center text-[10px] font-bold text-white drop-shadow">
          Could not play video. Check the URL and try again.
        </span>
      )}
    </div>
  );
}
