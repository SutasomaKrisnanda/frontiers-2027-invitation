import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { Reveal } from '../shared/Reveal';
import { BrandLockup } from './BrandLockup';
import { PolaroidFrame } from './PolaroidFrame';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * Zona A — Hero Pembuka (03a)
 * "You Are Invited!" heading, lined "Frontiers 2027" paper, pinned polaroids,
 * hands sliding in from the screen edges, scroll cue and the tropical leaves
 * that bridge into Zona B.
 */
export function SectionHero03a() {
  const shouldReduceMotion = useReducedMotion();

  const handMotion = (fromX) => ({
    initial: { opacity: 0, x: shouldReduceMotion ? 0 : fromX },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: shouldReduceMotion ? 0.25 : 1.05,
      ease: EASE_SMOOTH,
      delay: 0.3,
    },
  });

  return (
    <section
      id="zona-a"
      aria-labelledby="view3-hero-title"
      className="relative z-20 flex min-h-[100svh] w-full flex-col overflow-x-clip"
      style={{
        background:
          'linear-gradient(180deg, #827476 0%, #A89698 8%, #C1AFB1 16%, #D7C0C4 30%, #EAD0D5 48%, #F1D8DC 60%, #D3B8BD 76%, #8E7F80 92%, #7A6D6E 100%)',
      }}
    >
      {/* Soft pink-mauve glow in the middle, darker vignette at the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 66% at 50% 52%, rgba(255,246,245,0.62) 0%, rgba(255,246,245,0.3) 34%, rgba(255,246,245,0) 68%), radial-gradient(95% 58% at 50% 100%, rgba(38,27,25,0.38) 0%, rgba(38,27,25,0) 62%)',
        }}
      />

      {/* Top bar: Hermestha FK Undiksha lockup */}
      <header className="relative z-30 flex items-center px-4 pb-0.5 pt-[max(0.75rem,env(safe-area-inset-top,0px))]">
        <BrandLockup />
      </header>

      {/* Main stage */}
      <div className="relative z-50 flex flex-1 flex-col items-center justify-center px-4 pb-[11.4vw]">
        <Reveal
          as="h1"
          id="view3-hero-title"
          delay={0.05}
          className="whitespace-nowrap text-center font-serif text-[clamp(2.15rem,11vw,3.55rem)] font-bold leading-none tracking-[-0.01em] text-white"
          style={{
            textShadow:
              '0 2px 0 rgba(110,80,86,0.5), 0 8px 22px rgba(62,40,45,0.45)',
          }}
        >
          You Are Invited!
        </Reveal>

        {/* Paper + pinned polaroids (wrapper nudged left to centre the visible sheet) */}
        <div className="relative mt-[0.5vw] w-[97%] max-w-[396px] -translate-x-[2.5vw]">
          <Reveal delay={0.05} y={24} className="relative z-10">
            <img
              src="/assets/view3/paper-frontiers.png"
              alt="Kertas bergaris bertuliskan Frontiers 2027"
              draggable="false"
              loading="eager"
              decoding="async"
              className="h-auto w-full origin-center rotate-[-6deg] select-none drop-shadow-[0_18px_26px_rgba(54,30,34,0.28)]"
            />
          </Reveal>

          {/* Left polaroid — portrait crop, group photo, pinned */}
          <Reveal
            delay={0.17}
            y={24}
            className="absolute -left-[5.5%] top-[6.5%] z-20 w-[25.3%]"
          >
            <PolaroidFrame
              src="/assets/view3/polaroid-1.webp"
              aspect="aspect-[2/3]"
              imgClassName="object-[50%_45%]"
              loading="eager"
              className="rotate-[-8deg]"
            >
              <img
                src="/assets/shared/pin-red.png"
                alt=""
                aria-hidden="true"
                draggable="false"
                className="absolute -left-2 -top-3 h-7 w-7 -rotate-12 drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
              />
            </PolaroidFrame>
          </Reveal>

          {/* Right polaroid — portrait crop, peeking from the right edge */}
          <Reveal
            delay={0.29}
            y={24}
            className="absolute -right-[34%] -top-[7.3%] z-20 w-[38%]"
          >
            <PolaroidFrame
              src="/assets/view3/polaroid-4.webp"
              aspect="aspect-[3/4]"
              imgClassName="object-[20%_30%]"
              loading="eager"
              className="rotate-[4deg]"
            />
          </Reveal>
        </div>

        {/* Scroll cue */}
        <Reveal
          delay={0.35}
          className="relative z-50 mt-[23vw] flex flex-col items-center gap-2.5"
        >
          <p className="font-sans text-[1.28rem] font-bold leading-none tracking-[0.015em] text-white drop-shadow-[0_2px_4px_rgba(60,35,40,0.55)]">
            Scroll down
          </p>
          <span
            aria-hidden="true"
            className="flex h-[64px] w-[42px] items-center justify-center rounded-full border-[3px] border-white/95 shadow-[0_4px_14px_rgba(50,30,35,0.25)]"
          >
            <ArrowDown
              strokeWidth={2.6}
              className={`h-6 w-6 text-white ${
                shouldReduceMotion ? '' : 'animate-scroll-arrow'
              }`}
            />
          </span>
        </Reveal>

        {/* Hands entering from the screen edges */}
        <motion.img
          src="/assets/view3/hand-left.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          {...handMotion(-40)}
          className="pointer-events-none absolute bottom-[13vw] left-[-31vw] z-30 w-[66vw] max-w-[330px] select-none"
        />
        <motion.img
          src="/assets/view3/hand-right.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          {...handMotion(40)}
          className="pointer-events-none absolute bottom-[21vw] right-[-35vw] z-30 w-[73vw] max-w-[365px] select-none"
        />
      </div>

      {/* Tropical leaves bridging naturally into Zona B */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[9vw] left-[-5%] z-40 w-[110%] select-none"
      >
        <div className={shouldReduceMotion ? '' : 'animate-leaves-sway'}>
          <img
            src="/assets/view3/leaves-divider.png"
            alt=""
            draggable="false"
            loading="eager"
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}

export default SectionHero03a;
