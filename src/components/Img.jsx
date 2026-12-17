// `fill` = absolutely fills a positioned parent (used for overlay heroes). Otherwise uses an aspect-ratio box.
export default function Img({ img, ratio = 'aspect-[16/10]', sizes = '(min-width:1024px) 50vw, 100vw', className = '', eager = false, alt, fill = false }) {
  const base = fill ? 'absolute inset-0 w-full h-full object-cover rounded-2xl' : `${ratio} w-full object-cover rounded-2xl`;
  if (!img) return <div className={`${fill ? 'absolute inset-0' : ratio} rounded-2xl ${className} bg-gradient-to-br from-navy to-navy-900 grid place-items-center text-white/20 font-head text-5xl`} aria-hidden>N</div>;
  const pos = img.focal ? `${img.focal.x}% ${img.focal.y}%` : 'center';
  const fallback = (event) => {
    if (img.fallback && event.currentTarget.src !== img.fallback) {
      event.currentTarget.removeAttribute('srcset');
      event.currentTarget.src = img.fallback;
    }
  };
  return <img src={img.md || img.url} srcSet={img.srcSet} onError={fallback} sizes={sizes} width={img.width || undefined} height={img.height || undefined} alt={alt ?? img.alt ?? ''} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchpriority={eager ? 'high' : undefined} style={{ objectPosition: pos }} className={`${base} ${className}`} />;
}
