/**
 * Purely decorative, fixed-position gradient blobs that create the
 * "digital" ambient motion behind the content without affecting layout.
 */
export function BackgroundBlobs() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-base-950">
      <div className="absolute left-1/4 top-0 h-[32rem] w-[32rem] animate-blob rounded-full bg-accent-500/10 blur-[140px]" />
      <div className="absolute right-0 top-1/3 h-[28rem] w-[28rem] animate-blob rounded-full bg-accent-600/10 blur-[140px] [animation-delay:-6s]" />
      <div className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] animate-blob rounded-full bg-accent-400/[0.06] blur-[140px] [animation-delay:-12s]" />
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
