/**
 * Hermestha FK Undiksha lockup used at the top-left of Zona A (03a) & Zona C (03c).
 */
export function BrandLockup({ className = '' }) {
  return (
    <div
      className={`inline-flex select-none items-center gap-1.5 text-white ${className}`}
    >
      <img
        src="/assets/shared/Logo%20Hermestha.png"
        alt=""
        aria-hidden="true"
        draggable="false"
        className="h-7 w-7 shrink-0 rounded-full object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.32)]"
      />
      <span className="flex flex-col font-sans leading-[1.08]">
        <span className="text-[0.76rem] font-medium tracking-[0.01em]">
          Hermestha
        </span>
        <span className="text-[0.84rem] font-bold tracking-[0.01em]">
          FK Undiksha
        </span>
      </span>
    </div>
  );
}

export default BrandLockup;
