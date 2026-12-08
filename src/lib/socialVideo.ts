export type SocialVideoProvider = 'file' | 'tiktok' | 'youtube';

export type SocialVideoSource = {
  provider: SocialVideoProvider;
  src: string;
  previewSrc?: string;
  thumbnailUrl?: string;
};

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const TIKTOK_ID_PATTERN = /^\d{15,22}$/;

export function getSocialVideoSource(value?: string): SocialVideoSource | null {
  if (!value?.trim()) return null;

  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }

  if (url.protocol !== 'https:') return null;

  const hostname = url.hostname.toLowerCase();
  if (hostname === 'tiktok.com' || hostname.endsWith('.tiktok.com')) {
    const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1]
      ?? url.pathname.match(/\/player\/v1\/(\d+)/)?.[1];
    if (!videoId || !TIKTOK_ID_PATTERN.test(videoId)) return null;

    return {
      provider: 'tiktok',
      src: `https://www.tiktok.com/player/v1/${videoId}?autoplay=1&muted=1&controls=0`,
      previewSrc: `https://www.tiktok.com/player/v1/${videoId}?autoplay=0&muted=1&controls=0`,
    };
  }

  const isYouTubeHost = hostname === 'youtube.com'
    || hostname.endsWith('.youtube.com')
    || hostname === 'youtu.be'
    || hostname === 'youtube-nocookie.com'
    || hostname.endsWith('.youtube-nocookie.com');

  if (isYouTubeHost) {
    const videoId = hostname === 'youtu.be'
      ? url.pathname.split('/').filter(Boolean)[0]
      : url.searchParams.get('v')
        || url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    if (!videoId || !YOUTUBE_ID_PATTERN.test(videoId)) return null;

    const params = new URLSearchParams({
      autoplay: '1',
      controls: '0',
      loop: '1',
      mute: '1',
      playsinline: '1',
      playlist: videoId,
      rel: '0',
    });

    return {
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    };
  }

  return { provider: 'file', src: url.toString() };
}
