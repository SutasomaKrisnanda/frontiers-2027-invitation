import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FallingPetals } from './FallingPetals';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * View 1: Halaman Surat Interaktif (01 -> 01b) — Blueprint Section 5.1.
 *
 * Choreography timeline on Wax Seal or "Open" pill click:
 * - t = 0ms:    Cover texts ("SURAT Special untukmu", recipient name, "Open" button) fade out (300ms).
 * - t = 150ms:  Wax Seal scales up slightly then cracks/fades (400ms); pink lily slides out bottom-left (450ms).
 * - t = 350ms:  Kraft envelope flap opens upward in 3D (rotateX 180deg, origin top, 350ms).
 * - t = 550ms:  Pink invitation card (01b) rises smoothly out of the pocket (y: 120 -> 0, 1100ms, [0.22,1,0.36,1]).
 * - t = 1800ms: Triggers smooth cross-fade transition to View 2 (500ms).
 */
export function CoverEnvelopeView({
  guestName,
  hasCustomGuest,
  roleLabel,
  onEnvelopeOpened,
  onUnlockAudio,
}) {
  const [isOpening, setIsOpening] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const handleOpenEnvelope = useCallback(() => {
    if (isOpening) return;

    // 1. Prime browser audio permissions on direct user gesture
    if (onUnlockAudio) {
      onUnlockAudio();
    }

    setIsOpening(true);

    // 2. Schedule View 1 -> View 2 handoff at t = 1800ms (or faster if reduced motion)
    const handoffDelay = shouldReduceMotion ? 650 : 1800;
    transitionTimerRef.current = window.setTimeout(() => {
      if (onEnvelopeOpened) {
        onEnvelopeOpened();
      }
    }, handoffDelay);
  }, [isOpening, onEnvelopeOpened, onUnlockAudio, shouldReduceMotion]);

  return (
    <section
      aria-label="Halaman Pembuka Surat Undangan Frontiers 2027"
      className="relative w-full min-h-[100svh] overflow-hidden bg-grass-base flex flex-col items-center justify-between px-5 pt-8 pb-10 select-none"
    >
      {/* Layer 0: Seamless Picnic Grass Background + Soft Vignette for Text Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("/assets/shared/bg-grass-tile.webp")',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(20, 38, 6, 0.06) 0%, rgba(18, 34, 6, 0.44) 100%), linear-gradient(180deg, rgba(16, 30, 5, 0.38) 0%, rgba(16, 30, 5, 0.05) 30%, rgba(16, 30, 5, 0.08) 70%, rgba(14, 28, 4, 0.48) 100%)',
        }}
      />

      {/* Layer 1: Ambient Falling Pink Petals */}
      <FallingPetals />

      {/* Top Cover Heading: "SURAT / Special untukmu" (fades out at t = 0ms, 300ms) */}
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={
          isOpening
            ? { opacity: 0, y: -12, pointerEvents: 'none' }
            : { opacity: 1, y: 0, pointerEvents: 'auto' }
        }
        transition={{
          duration: isOpening ? 0.3 : 0.75,
          ease: EASE_SMOOTH,
        }}
        className="relative z-20 flex flex-col items-center text-center mt-5"
      >
        <h1
          className="flex items-baseline justify-center pb-2 text-paper-cream leading-none"
          style={{
            textShadow:
              '0 4px 16px rgba(18, 30, 6, 0.55), 0 2px 4px rgba(18, 30, 6, 0.45)',
          }}
        >
          <span className="font-script text-[4.5rem] xs:text-[5rem] leading-none text-blush-bg mr-1 rotate-[-10deg] -translate-x-0.5">
            S
          </span>
          <span className="font-serif text-[2.45rem] xs:text-[2.7rem] font-bold tracking-[0.14em] text-paper-cream">
            URAT
          </span>
        </h1>
        <p
          className="mt-3 -rotate-3 whitespace-nowrap font-sans text-[clamp(1.8rem,8.2vw,2.75rem)] font-bold leading-none tracking-[-0.02em] text-white"
          style={{
            textShadow:
              '0 2px 4px rgba(18, 30, 6, 0.6), 0 4px 16px rgba(18, 30, 6, 0.55)',
          }}
        >
          <span className="font-extrabold">Special</span> untukmu
        </p>
      </motion.header>

      {/* Centerpiece: Interactive Kraft Envelope Stage (01 -> 01b) */}
      <div className="relative z-20 w-full flex items-center justify-center my-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, rotate: -2.5 }}
          animate={
            isOpening
              ? {
                  opacity: 1,
                  scale: 1.02,
                  rotate: -1,
                  y: 26,
                }
              : {
                  opacity: 1,
                  scale: 1,
                  rotate: -2.5,
                  y: 0,
                }
          }
          transition={{
            duration: isOpening ? 0.85 : 0.8,
            ease: EASE_SMOOTH,
          }}
          style={{ perspective: 1200 }}
          className="relative w-[92%] max-w-[395px] aspect-[2615/2813] -mt-28 mb-2"
        >
          {/* 1. Envelope Back Body (2615x2813 — body occupies bottom ~59.76%) */}
          <img
            src="/assets/view1/env-back.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            className="pointer-events-none absolute inset-0 z-10 w-full h-full object-contain"
            style={{
              filter:
                'drop-shadow(0 24px 30px rgba(18, 30, 6, 0.56)) drop-shadow(0 8px 14px rgba(34, 18, 10, 0.36))',
            }}
          />

          {/* 2. Opened Upper Flap (2612x1123 — unfolds from -90deg -> 0deg at midpoint t=525ms) */}
          <motion.img
            src="/assets/view1/env-flap-opened.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            initial={{ rotateX: -90, opacity: 0 }}
            animate={
              isOpening
                ? { rotateX: 0, opacity: 1 }
                : { rotateX: -90, opacity: 0 }
            }
            transition={{
              delay: shouldReduceMotion ? 0.1 : 0.525,
              duration: shouldReduceMotion ? 0.15 : 0.175,
              ease: 'easeOut',
            }}
            style={{
              transformOrigin: 'bottom center',
              backfaceVisibility: 'hidden',
              filter: 'drop-shadow(0 -6px 14px rgba(20, 32, 8, 0.32))',
            }}
            className="pointer-events-none absolute top-[0.45%] left-0 z-[15] w-full h-[39.92%] object-fill"
          />

          {/* 3. Pocket Clipping Sleeve + Rising Invitation Card (01b) */}
          <div className="pointer-events-none absolute left-[7.5%] right-[7.5%] top-[-14%] bottom-[1.8%] z-20 overflow-hidden flex items-end justify-center">
            <motion.div
              initial={{ y: 185, opacity: 0 }}
              animate={
                isOpening
                  ? { y: 0, opacity: 1 }
                  : { y: 185, opacity: 0 }
              }
              transition={{
                y: {
                  delay: shouldReduceMotion ? 0.15 : 0.55,
                  duration: shouldReduceMotion ? 0.35 : 1.1,
                  ease: EASE_SMOOTH,
                },
                opacity: {
                  delay: shouldReduceMotion ? 0.1 : 0.42,
                  duration: 0.15,
                },
              }}
              className="w-full pb-[6%]"
            >
              <img
                src="/assets/view1/card-preview-01b.webp"
                alt="Kartu Undangan You Are Invited — Frontiers 2027"
                draggable="false"
                className="w-full h-auto rounded-xl shadow-2xl border border-white/60"
              />
            </motion.div>
          </div>

          {/* 4. Envelope Front Pocket (2615x2813 — masks lower portion of card) */}
          <img
            src="/assets/view1/env-pocket.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            className="pointer-events-none absolute inset-0 z-30 w-full h-full object-contain"
          />

          {/* 5. Closed Upper Flap (2072x1352 — folds upward 0deg -> 90deg from t=350ms..525ms) */}
          <motion.img
            src="/assets/view1/env-flap-closed.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            initial={{ rotateX: 0, opacity: 1 }}
            animate={
              isOpening
                ? { rotateX: 90, opacity: 0 }
                : { rotateX: 0, opacity: 1 }
            }
            transition={{
              rotateX: {
                delay: shouldReduceMotion ? 0.05 : 0.35,
                duration: shouldReduceMotion ? 0.12 : 0.175,
                ease: 'easeIn',
              },
              opacity: {
                delay: shouldReduceMotion ? 0.15 : 0.51,
                duration: 0.03,
              },
            }}
            style={{
              transformOrigin: 'top center',
              backfaceVisibility: 'hidden',
              filter: 'drop-shadow(0 8px 10px rgba(48, 26, 12, 0.28))',
            }}
            className="pointer-events-none absolute top-[40.15%] left-0 z-40 w-full aspect-[2072/1352] object-contain object-top"
          />

          {/* 6. Interactive Wax Seal Hotspot (t = 150ms: scale up -> crack/vanish 400ms) */}
          <div className="absolute left-1/2 top-[76.5%] z-50 w-[22.5%] aspect-square -translate-x-1/2 -translate-y-1/2">
            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              disabled={isOpening}
              aria-label="Buka segel amplop undangan"
              initial={{ scale: 1, opacity: 1 }}
              animate={
                isOpening
                  ? {
                      scale: [1, 1.18, 0.35],
                      rotate: [0, -6, 12],
                      opacity: [1, 1, 0],
                    }
                  : {
                      scale: 1,
                      rotate: 0,
                      opacity: 1,
                    }
              }
              transition={
                isOpening
                  ? {
                      delay: shouldReduceMotion ? 0 : 0.15,
                      duration: shouldReduceMotion ? 0.2 : 0.4,
                      times: [0, 0.38, 1],
                      ease: EASE_SMOOTH,
                    }
                  : { duration: 0.3 }
              }
              className="group relative w-full h-full rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blush-bg"
            >
              {/* Subtle interactive pulse halo when idle */}
              {!isOpening && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full border-2 border-[#FCEAE9]/55 animate-wax-ripple"
                />
              )}

              <div
                className={`relative w-full h-full flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
                  !isOpening ? 'animate-wax-pulse' : ''
                }`}
              >
                <img
                  src="/assets/view1/wax-seal.png"
                  alt="Segel Lilin Hermestha"
                  draggable="false"
                  className="w-full h-full object-contain"
                />
                {/* Embossed Hermestha crest inside wax seal */}
                <img
                  src="/assets/shared/Logo%20Hermestha.png"
                  alt=""
                  aria-hidden="true"
                  draggable="false"
                  className="pointer-events-none absolute w-[54%] h-[54%] object-contain opacity-35 mix-blend-luminosity sepia brightness-90 contrast-125"
                />
              </div>
            </motion.button>
          </div>

          {/* 7. Pink Stargazer Lily at Bottom-Left Corner (idle sway 5.8s; slides out at t=150ms, 450ms) */}
          <motion.div
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={
              isOpening
                ? { x: -58, y: 42, opacity: 0, rotate: -20 }
                : { x: 0, y: 0, opacity: 1, rotate: 0 }
            }
            transition={{
              delay: isOpening && !shouldReduceMotion ? 0.15 : 0,
              duration: shouldReduceMotion ? 0.2 : 0.45,
              ease: EASE_SMOOTH,
            }}
            className="pointer-events-none absolute -bottom-[5%] -left-[5%] z-50 w-[29%] aspect-square"
          >
            <img
              src="/assets/view1/flower-lily.png"
              alt=""
              aria-hidden="true"
              draggable="false"
              className={`w-full h-full object-contain drop-shadow-lg ${
                !isOpening ? 'animate-lily-sway' : ''
              }`}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom Recipient Name & Pill "Open" Button (fades out at t = 0ms, 300ms) */}
      <motion.footer
        initial={{ opacity: 0, y: 16 }}
        animate={
          isOpening
            ? { opacity: 0, y: 12, pointerEvents: 'none' }
            : { opacity: 1, y: 0, pointerEvents: 'auto' }
        }
        transition={{
          duration: isOpening ? 0.3 : 0.75,
          delay: isOpening ? 0 : 0.12,
          ease: EASE_SMOOTH,
        }}
        className="relative z-20 w-full flex flex-col items-center text-center mb-4"
      >
        {/* Personalized Recipient Block */}
        <div
          className="mb-4 px-4"
          style={{
            textShadow:
              '0 2px 12px rgba(16, 28, 5, 0.72), 0 1px 3px rgba(16, 28, 5, 0.5)',
          }}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/90">
            Kepada Yth.
          </p>
          <p className="mt-1 font-sans text-lg xs:text-xl font-bold text-white leading-snug break-words max-w-[310px]">
            {guestName}
          </p>
          {hasCustomGuest && (
            <p className="mt-0.5 font-sans text-xs font-medium text-paper-cream">
              {roleLabel}
            </p>
          )}
        </div>

        {/* Blush Pill "Open" Button with Botanical Flower Accent */}
        <button
          type="button"
          onClick={handleOpenEnvelope}
          disabled={isOpening}
          className="group relative inline-flex items-center justify-center min-w-[168px] h-12 px-9 rounded-full bg-blush-pill shadow-pill border border-white/65 overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {/* Decorative crimson flower watercolor texture inside pill */}
          <img
            src="/assets/view1/btn-flower-accent.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-95 transition-transform duration-300 group-hover:scale-105"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EBB9C4]/80 via-[#EBB9C4]/45 to-transparent"
          />

          <span className="relative z-10 font-serif text-lg font-bold tracking-wide text-wax-seal pr-3 drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
            Open
          </span>
        </button>
      </motion.footer>
    </section>
  );
}

export default CoverEnvelopeView;
