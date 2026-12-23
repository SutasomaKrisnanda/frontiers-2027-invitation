import { useState, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Smartphone, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Desktop / Tablet Blocker (> 540px) — Blueprint Section 4.2.
 * Displays a dynamic QR code of window.location.href (preserving `?to=`)
 * styled harmoniously with the Botanical Scrapbook theme.
 */
export function DesktopQRGate({ guestName, hasCustomGuest, viewportWidth }) {
  const [copied, setCopied] = useState(false);

  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://frontiers2027.local';

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = currentUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  }, [currentUrl]);

  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden bg-blush-bg flex items-center justify-center px-6 py-10">
      {/* Soft botanical scrapbook background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-55"
        style={{
          backgroundImage:
            'radial-gradient(circle at 15% 18%, rgba(235, 185, 196, 0.45), transparent 42%), radial-gradient(circle at 85% 82%, rgba(214, 136, 155, 0.28), transparent 45%)',
        }}
      />

      <img
        src="/assets/shared/petals-overlay.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-10 -left-10 w-72 opacity-60 rotate-12"
      />
      <img
        src="/assets/shared/petals-overlay.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-12 -right-8 w-80 opacity-60 -rotate-12 scale-x-[-1]"
      />

      {/* Scrapbook Note Card */}
      <motion.main
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[440px] rounded-3xl bg-paper-cream px-8 pt-10 pb-8 shadow-scrapbook border border-peach-wave/70 text-center"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, rgba(195, 162, 128, 0.14) 28px)',
        }}
      >
        {/* 3D Push-Pin at top center */}
        <img
          src="/assets/shared/pin-red.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-5 left-1/2 -translate-x-1/2 w-11 h-11 object-contain drop-shadow-md"
        />

        {/* Decorative Lily on bottom-left corner of card */}
        <img
          src="/assets/view1/flower-lily.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-7 -left-7 w-20 h-20 object-contain drop-shadow-md animate-lily-sway"
        />

        {/* Header: Hermestha Logo + Title */}
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/80 px-3.5 py-1.5 shadow-sm border border-kraft-main/25">
            <img
              src="/assets/shared/Logo%20Hermestha.png"
              alt="Logo Hermestha FK Undiksha"
              className="w-7 h-7 object-contain"
            />
            <span className="text-xs font-semibold tracking-wide text-hermestha-blue">
              Hermestha FK Undiksha
            </span>
          </div>

          {/* Frontiers 2027 Logotype */}
          <h1 className="mt-4 flex items-baseline justify-center text-wax-seal leading-none select-none">
            <span className="font-script text-6xl sm:text-7xl text-blush-deep -mr-1">
              F
            </span>
            <span className="font-serif text-4xl sm:text-[2.6rem] font-bold tracking-tight text-wax-seal">
              rontiers
            </span>
            <span className="ml-2 rounded-full bg-blush-pill/60 px-2.5 py-0.5 font-sans text-xs font-bold tracking-wider text-wax-seal">
              2027
            </span>
          </h1>

          <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.18em] text-mocha-text/80">
            Rekreasi Fungsionaris
          </p>
        </div>

        {/* Personalized Greeting */}
        <div className="mt-5 rounded-2xl bg-blush-bg/85 px-4 py-3 border border-blush-pill/60">
          <p className="text-sm font-medium text-mocha-text">
            Halo,{' '}
            <span className="font-semibold text-wax-seal">
              {guestName}
            </span>
            !
          </p>
          {hasCustomGuest && (
            <p className="mt-0.5 text-[11px] text-mocha-text/80">
              Fungsionaris Hermestha
            </p>
          )}
        </div>

        {/* Dynamic QR Code Polaroid Frame */}
        <div className="mt-6 flex justify-center">
          <div className="relative rounded-2xl bg-white p-4 shadow-md border border-kraft-main/30">
            {/* Washi tape top accent */}
            <div
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-20 -rotate-2 rounded-sm bg-blush-pill/75 backdrop-blur-sm shadow-sm"
            />
            <QRCodeSVG
              value={currentUrl}
              size={196}
              bgColor="#FFFFFF"
              fgColor="#5C3222"
              level="M"
              includeMargin={false}
            />
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-mocha-text">
              <Smartphone className="w-3.5 h-3.5 text-blush-deep" />
              <span>Scan via Kamera HP</span>
            </div>
          </div>
        </div>

        {/* Instruction */}
        <p className="mt-5 text-xs leading-relaxed text-mocha-text px-2">
          Undangan ini dirancang khusus untuk pengalaman layar ponsel. Scan QR
          Code di atas menggunakan kamera HP kamu.
        </p>

        {/* Copy Link Secondary Button + Toast */}
        <div className="mt-5 flex flex-col items-center">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blush-pill/85 hover:bg-blush-pill active:scale-[0.98] transition-all px-5 py-2.5 text-xs font-semibold text-wax-seal shadow-sm border border-white/70 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-grass-base" />
                <span>Link tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-wax-seal/80" />
                <span>Salin Link Undangan</span>
              </>
            )}
          </button>

          {/* Subtle viewport hint for developer inspection */}
          <p className="mt-3.5 inline-flex items-center gap-1 text-[11px] text-mocha-text/65">
            <Sparkles className="w-3 h-3 text-blush-deep/80" />
            <span>
              Layar saat ini {viewportWidth}px (&gt; 540px) · Gunakan mode Mobile DevTools untuk preview langsung
            </span>
          </p>
        </div>
      </motion.main>
    </div>
  );
}

export default DesktopQRGate;
