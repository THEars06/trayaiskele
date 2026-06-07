const isVideoUrl = (src: string) => /\.(mp4|webm|ogg)$/i.test(src || '');

export default function PageHeroMedia({ src, alt }: { src: string; alt: string }) {
  if (isVideoUrl(src)) {
    return (
      <video
        src={src}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
