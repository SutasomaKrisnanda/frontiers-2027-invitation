import { motion, useReducedMotion } from 'framer-motion';
import { Reveal } from '../shared/Reveal';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * Zona D — Penutup Roadtrip (03d)
 * Dark wood fading into a night-to-day sky, pastel clouds drifting slowly,
 * "See You in" + oversized pink "Frontiers" wordmark, and the pink bus
 * driving in from the left with an idle engine bounce and exhaust smoke puffs.
 */
export function SectionClosing03d() {
  const shouldReduceMotion = useReducedMotion();

  const sceneVariants = {
    hidden: {},
    visible: {},
  };

  const busVariants = {
    hidden: {
      x: shouldReduceMotion ? 0 : '-175%',
      opacity: 0,
    },
    visible: {
      x: '0%',
      opacity: 1,
    },
  };

  return (
    <section
      id="zona-d"
      aria-labelledby="view3-closing-title"
      className="relative z-10 flex min-h-[100svh] w-full flex-col overflow-hidden bg-sky-top"
      style={{
        /*
         * Colour-matched to the reference 03d sheet: warm near-black at the
         * seam with 03c (#150e0a), sinking into a full black shadow band
         * around 11-14% of the section, then lifting slowly into the teal
         * sky (title sits on the dark part, clouds on the bright part).
         */
        background:
          'linear-gradient(180deg, #110d0b 0%, #0f0c0a 2.5%, #0b0a08 5%, #060808 8%, #030506 11%, #010202 14%, #090d0f 17%, #10181b 20%, #1a272c 24%, #24363d 28%, #2e444d 32%, #37535e 36%, #41626f 40%, #4d7484 45%, #598698 50%, #6698ad 55%, #71aac0 60%, #7dbcd5 65%, #89cee9 70%, #8ED1E8 76%, #8ED1E8 100%)',
      }}
    >
      {/* Faint dark wood grain at the very top, swallowed by the black shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[21vw] max-h-[104px] opacity-[0.5]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(9,9,8,0.88) 0%, rgba(8,8,8,0.95) 35%, rgba(4,6,7,1) 70%, rgba(1,2,3,1) 100%), url('/assets/view3/bg-wood-plank.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center 25%',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.3) 70%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.3) 70%, transparent 100%)',
        }}
      />

      {/* Slow horizontal cloud drift */}
      <img
        src="/assets/view3/clouds-layer.png"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        decoding="async"
        className={`pointer-events-none absolute left-[-14%] top-[20%] z-0 w-[128%] max-w-none select-none ${
          shouldReduceMotion ? '' : 'animate-cloud-drift'
        }`}
      />
      <img
        src="/assets/view3/clouds-layer.png"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        decoding="async"
        className={`pointer-events-none absolute left-[-6%] top-[36%] z-0 w-[116%] max-w-none select-none opacity-70 ${
          shouldReduceMotion ? '' : 'animate-cloud-drift-reverse'
        }`}
      />

      {/* Copy */}
      <div className="relative z-20 flex flex-1 flex-col px-5 pt-[17vh]">
        <Reveal
          as="h2"
          id="view3-closing-title"
          className="font-sans text-[clamp(2.9rem,14.4vw,5.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)]"
        >
          <span className="block">See You</span>{' '}
          <span className="block">in</span>
        </Reveal>

        <Reveal
          delay={0.14}
          y={28}
          amount={0.25}
          className="relative z-20 mb-[26vh] mt-auto flex select-none items-center justify-center"
        >
          <span className="sr-only">Frontiers</span>
          <span
            aria-hidden="true"
            className="frontiers-glow inline-flex items-baseline font-serif font-bold leading-none text-frontiers-pink"
          >
            <span className="mr-[-0.07em] translate-y-[0.05em] font-script text-[clamp(5.2rem,25vw,8.8rem)] font-normal leading-[0.55]">
              F
            </span>
            <span className="text-[clamp(3.05rem,15.4vw,5.5rem)] tracking-[-0.02em]">
              rontiers
            </span>
          </span>
        </Reveal>
      </div>

      {/* Bus scene: bushes, road, pink bus + smoke */}
      <motion.div
        aria-hidden="true"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={sceneVariants}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[250px] select-none"
      >
        {/* Bushes behind the road */}
        <img
          src="/assets/view3/bushes-road.png"
          alt=""
          draggable="false"
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 bottom-[76px] z-0 w-full"
        />

        {/* Asphalt road with dashed lane markings */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-[88px]">
          <div className="absolute inset-x-0 top-0 h-[11px] bg-[#C7CBD4]" />
          <div className="absolute inset-x-0 bottom-0 top-[11px] bg-asphalt" />
          <div
            className="absolute inset-x-0 top-[55px] h-[5px] opacity-90"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #F5F1E8 0 28px, transparent 28px 54px)',
            }}
          />
        </div>

        {/* Pink bus */}
        <motion.div
          variants={busVariants}
          transition={{
            duration: shouldReduceMotion ? 0.3 : 1.15,
            ease: EASE_SMOOTH,
            delay: 0.15,
          }}
          className="absolute bottom-[28px] right-[1.5%] z-20 w-[67%] max-w-[350px] will-change-transform"
        >
          {!shouldReduceMotion && (
            <>
              <img
                src="/assets/view3/bus-smoke.png"
                alt=""
                draggable="false"
                loading="lazy"
                decoding="async"
                className="animate-bus-smoke absolute -left-[20%] bottom-[4%] z-0 w-[46%] max-w-none origin-right opacity-0"
              />
              <img
                src="/assets/view3/bus-smoke.png"
                alt=""
                draggable="false"
                loading="lazy"
                decoding="async"
                className="animate-bus-smoke absolute -left-[28%] bottom-[0%] z-0 w-[52%] max-w-none origin-right opacity-0"
                style={{ animationDelay: '1.2s' }}
              />
            </>
          )}
          <img
            src="/assets/view3/bus-pink.png"
            alt=""
            draggable="false"
            loading="lazy"
            decoding="async"
            className={`relative z-10 block w-full ${
              shouldReduceMotion ? '' : 'animate-bus-engine'
            }`}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

export default SectionClosing03d;
