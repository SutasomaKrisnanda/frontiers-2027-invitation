/**
 * Instant-photo paper frame for the raw group photos (polaroid-*.webp).
 * The source webp files are unframed photos, so the white border + bottom
 * caption lip is rendered with HTML/CSS around them.
 */
export function PolaroidFrame({
  src,
  alt = '',
  aspect = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  loading = 'lazy',
  children,
}) {
  return (
    <div
      aria-hidden={alt === '' ? 'true' : undefined}
      className={`relative bg-[#FCFAF5] p-[5px] pb-[17px] shadow-[0_12px_26px_-10px_rgba(30,18,12,0.55),0_3px_8px_rgba(30,18,12,0.22)] ${className}`}
    >
      <div className={`w-full overflow-hidden bg-[#d9d3ca] ${aspect}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          draggable="false"
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      </div>
      {children}
    </div>
  );
}

export default PolaroidFrame;
