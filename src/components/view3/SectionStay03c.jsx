import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Reveal } from '../shared/Reveal';
import { BrandLockup } from './BrandLockup';
import { PolaroidFrame } from './PolaroidFrame';

const ACTIVITIES = [
  'Glamping',
  'Games',
  'Makan malam +',
  'Breakfast',
  'Grill',
  'Api unggun',
  'Kembang api',
];

const FACILITIES = [
  {
    id: 'bed',
    content: (
      <>
        <strong className="font-bold">2 Bed size</strong> 120 cm x 200 cm
      </>
    ),
  },
  {
    id: 'supplies',
    content: (
      <>
        <strong className="font-bold">In-room supplies</strong> (kopi, teh
        &amp; gula)
      </>
    ),
  },
  {
    id: 'socket',
    content: (
      <>
        <strong className="font-bold">Soket</strong> listrik
      </>
    ),
  },
  {
    id: 'public',
    content: (
      <>
        <strong className="font-bold">Fasilitas</strong> umum
      </>
    ),
  },
  {
    id: 'wifi',
    content: (
      <>
        <strong className="font-bold">Free WiFi</strong> area resto
      </>
    ),
  },
  {
    id: 'toilet',
    content: (
      <>
        <strong className="font-bold">Toilet</strong> umum
      </>
    ),
  },
  {
    id: 'heater',
    content: (
      <>
        Water <strong className="font-bold">heater</strong>
      </>
    ),
  },
];

function WashiTape({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-[13px] w-[42px] bg-[#E8D4AC]/90 shadow-[0_2px_3px_rgba(40,25,10,0.22)] ${className}`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.28) 0 4px, transparent 4px 9px)',
      }}
    />
  );
}

/**
 * Zona C — Stay 2D1N & Fasilitas (03c)
 * Vertical wood plank backdrop, lined notebook with push-pin + binder clip,
 * glamping room photos with washi tape, pink "Kegiatan" note, kubu.camp
 * badge, facilities list, parallax edge polaroids, and the closing hashtag.
 *
 * Layout note: paper-notebook.png carries large transparent margins
 * (the visible sheet sits at ~9.5%..88% of its width and ~3.6%..95.6% of
 * its height). The bitmap is therefore anchored to the section separately
 * from the content, and every content block is placed with explicit
 * viewport-relative coordinates so the sheet and the text always scale
 * together — no block can drift onto the wood or spill past the page edge.
 */
export function SectionStay03c() {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Very light drift only — keeps the scrapbook composition anchored.
  const yLeftTop = useTransform(scrollYProgress, [0, 1], [-4, 5]);
  const yLeftA = useTransform(scrollYProgress, [0, 1], [6, -6]);
  const yLeftB = useTransform(scrollYProgress, [0, 1], [-5, 6]);
  const yRightA = useTransform(scrollYProgress, [0, 1], [6, -6]);
  const yRightB = useTransform(scrollYProgress, [0, 1], [-5, 6]);
  const yRightC = useTransform(scrollYProgress, [0, 1], [5, -5]);

  return (
    <section
      ref={sectionRef}
      id="zona-c"
      aria-labelledby="view3-stay-title"
      className="relative z-10 flex min-h-[100svh] w-full flex-col overflow-x-clip bg-wood-dark pb-0 pt-1"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(38,26,19,0.04) 0%, rgba(38,26,19,0) 26%, rgba(38,26,19,0.34) 54%, rgba(38,26,19,0.82) 80%, #150e0a 100%), url('/assets/view3/bg-wood-plank.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
      }}
    >
      {/* Top bar: Hermestha FK Undiksha lockup (overlay, so the title can sit higher) */}
      <header className="absolute left-0 top-0 z-20 flex w-full items-center px-4 pb-0.5 pt-1">
        <div className="origin-left scale-[0.68] min-[380px]:scale-[0.72] min-[420px]:scale-[0.8]">
          <BrandLockup />
        </div>
      </header>

      {/* Pink washi strips on the top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-[7.5vw] z-0 flex items-start gap-1.5 opacity-90"
      >
        <span className="h-11 w-[11px] rotate-[26deg] rounded-[1px] bg-[#F2A3B7] shadow-sm" />
        <span className="mt-1 h-12 w-[11px] rotate-[11deg] rounded-[1px] bg-[#F6BCC9] shadow-sm" />
        <span className="mt-2 h-10 w-[11px] rotate-[-4deg] rounded-[1px] bg-[#EFA0B4] shadow-sm" />
      </div>

      {/* Title */}
      <Reveal className="relative z-20 mt-[5.4vw] px-4 text-center">
        <h2
          id="view3-stay-title"
          className="font-sans text-[clamp(1.85rem,9.45vw,3.2rem)] font-extrabold leading-none tracking-[-0.025em] text-white drop-shadow-[0_3px_6px_rgba(25,12,6,0.5)]"
        >
          Stay 2D1N
        </h2>
        <p className="mt-[0.25rem] pl-[7.2%] text-left leading-none">
          <span className="sr-only">Frontiers 2027</span>
          <span aria-hidden="true" className="inline-flex items-baseline">
            <span className="font-script text-[clamp(1.2rem,7.9vw,3rem)] font-normal leading-[0.6] text-[#F7DCE0] drop-shadow-[0_2px_4px_rgba(25,12,6,0.45)]">
              F
            </span>
            <span className="font-serif text-[clamp(0.8rem,4.5vw,1.66rem)] font-semibold tracking-[-0.01em] text-white drop-shadow-[0_2px_4px_rgba(25,12,6,0.5)]">
              rontiers <span className="font-bold">2027</span>
            </span>
          </span>
        </p>
      </Reveal>

      {/*
        Notebook sheet stage. The stage box matches the VISIBLE sheet of
        paper-notebook.png (not the bitmap's transparent box), so children
        positioned in vw units sit on the paper at every viewport width.
        At 432px the visible sheet spans x 28..403 and y 95..609.
      */}
      <div className="relative z-10 mx-auto mt-[3.2vw] h-[118.9vw] w-full">
        {/* Decorative notebook paper bitmap (anchored so the visible sheet fills the stage) */}
        <img
          src="/assets/view3/paper-notebook.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute left-[-4vw] top-[-4.65vw] z-0 h-[129.2vw] w-[110.6vw] max-w-none select-none object-fill drop-shadow-[0_18px_28px_rgba(12,7,4,0.5)]"
        />

        {/* Binder clip + blank pink sticky note */}
        <img
          src="/assets/view3/binder-sticky-note.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute right-[6vw] top-[-8.8vw] z-10 w-[19vw] max-w-none rotate-[8deg] select-none drop-shadow-[0_8px_10px_rgba(20,10,5,0.35)]"
        />

        {/* Red push-pin at the top */}
        <img
          src="/assets/shared/pin-red.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
          className="pointer-events-none absolute left-[50.4vw] top-[0.7vw] z-30 w-[9.3vw] max-w-none -translate-x-1/2 rotate-[8deg] select-none drop-shadow-[0_5px_6px_rgba(20,10,5,0.4)]"
        />

        {/* Room photos + pink Kegiatan sticky note (right-side group) */}
        <div className="absolute left-[0.25vw] top-[13.5vw] z-10 grid w-[93.3vw] grid-cols-[29.5vw_26vw] items-start gap-[3.36vw] pl-[27.75vw]">
          <div className="relative">
            <Reveal delay={0.05} y={18} className="relative z-10 ml-[1.5%] w-[89%]">
              <div className="relative rotate-[-2.5deg] shadow-[0_10px_18px_-8px_rgba(20,12,8,0.55)]">
                <img
                  src="/assets/view3/photo-room-1.webp"
                  alt="Kamar glamping dengan tempat tidur"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="aspect-[3/2] w-full object-cover"
                />
                <WashiTape className="-top-2 right-[-6%] -rotate-[32deg]" />
              </div>
            </Reveal>

            <Reveal
              delay={0.15}
              y={18}
              className="relative z-20 -mt-[12%] ml-auto w-[87%]"
            >
              <div className="relative rotate-[3.5deg] shadow-[0_12px_22px_-8px_rgba(20,12,8,0.58)]">
                <img
                  src="/assets/view3/photo-room-2.webp"
                  alt="Kabin glamping kubu.camp"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                  className="aspect-[5/4] w-full object-cover"
                />
                <WashiTape className="-bottom-2 -left-2 -rotate-[16deg]" />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.2} y={18} className="relative z-20 mt-[0.5vw]">
            <div className="rotate-[1deg] rounded-[9px] bg-blush-deep px-1.5 pb-[11px] pt-[9px] text-center text-white shadow-[0_12px_20px_-8px_rgba(40,20,15,0.5)]">
              <p className="font-sans text-[clamp(0.45rem,2.9vw,1rem)] font-bold leading-none underline decoration-white/80 decoration-2 underline-offset-[4px]">
                Kegiatan
              </p>
              <ul className="mt-1.5 font-sans text-[clamp(0.42rem,2.6vw,0.92rem)] font-medium leading-[1.48]">
                {ACTIVITIES.map((activity) => (
                  <li key={activity}>{activity}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* kubu.camp badge */}
        <div className="absolute left-[12vw] top-[43.2vw] z-20 flex aspect-square w-[17.6vw] items-center justify-center rounded-full bg-white p-[1.35vw] shadow-[0_8px_16px_-6px_rgba(30,18,10,0.45)] ring-[0.65vw] ring-[#F3C4CC]">
          <img
            src="/assets/view3/logo-kubu-camp.png"
            alt="Logo kubu.camp"
            loading="lazy"
            decoding="async"
            draggable="false"
            className="h-full w-full rounded-full object-contain"
          />
        </div>

        {/* Fasilitas Kamar heading */}
        <div className="absolute left-[24vw] top-[53.4vw] z-10 w-[63.6vw] text-center">
          <h3 className="font-sans text-[clamp(0.45rem,3.7vw,1.28rem)] font-extrabold leading-[1.25] tracking-[-0.01em] text-[#1D1919]">
            Fasilitas Kamar
          </h3>
        </div>

        {/* Fasilitas Kamar list — sits fully on the sheet with a right margin */}
        <ul className="absolute left-[22.9vw] top-[63.2vw] z-10 w-[66.5vw] font-sans text-[clamp(0.45rem,3.73vw,1.3rem)] leading-[1.34] tracking-[-0.01em] text-[#2B2320]">
          {FACILITIES.map((item, index) => (
            <Reveal
              as="li"
              key={item.id}
              delay={0.04 + index * 0.055}
              y={14}
              amount={0.15}
            >
              {item.content}
            </Reveal>
          ))}
        </ul>

        {/* Pink ribbon under the paper */}
        <img
          src="/assets/view3/ribbon-pink.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute left-[54.6vw] top-[110.8vw] z-20 w-[10.4vw] max-w-none -translate-x-1/2 -rotate-6 select-none drop-shadow-[0_6px_8px_rgba(10,5,3,0.45)]"
        />

        {/* Edge polaroids peeking from the left / right edges */}
        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yLeftTop, rotate: -7 }}
          className="pointer-events-none absolute left-[-22.1vw] top-[-7.5vw] z-20 w-[31vw] max-w-none select-none"
        >
          <PolaroidFrame
            src="/assets/view3/polaroid-6.webp"
            aspect="aspect-[3/4]"
            imgClassName="object-[45%_50%]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yLeftA, rotate: -6 }}
          className="pointer-events-none absolute left-[-6.1vw] top-[13.9vw] z-20 w-[28vw] max-w-none select-none"
        >
          <PolaroidFrame src="/assets/view3/polaroid-1.webp" aspect="aspect-[4/3]">
            <img
              src="/assets/shared/pin-red.png"
              alt=""
              aria-hidden="true"
              draggable="false"
              className="absolute -left-2 -top-3 h-7 w-7 -rotate-6 drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            />
          </PolaroidFrame>
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yLeftB, rotate: 7 }}
          className="pointer-events-none absolute left-[-25vw] top-[64.9vw] z-20 w-[28vw] max-w-none select-none"
        >
          <PolaroidFrame
            src="/assets/view3/polaroid-2.webp"
            aspect="aspect-[3/4]"
            imgClassName="object-[48%_50%]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yRightA, rotate: 9 }}
          className="pointer-events-none absolute left-[96.2vw] top-[-12.1vw] z-20 w-[34vw] max-w-none select-none"
        >
          <PolaroidFrame
            src="/assets/view3/polaroid-3.webp"
            aspect="aspect-[4/3]"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yRightB, rotate: 9 }}
          className="pointer-events-none absolute left-[88.3vw] top-[74vw] z-20 w-[29vw] max-w-none select-none"
        >
          <PolaroidFrame src="/assets/view3/polaroid-1.webp" aspect="aspect-[4/3]">
            <img
              src="/assets/shared/pin-red.png"
              alt=""
              aria-hidden="true"
              draggable="false"
              className="absolute -top-3 left-[16%] h-7 w-7 -rotate-12 drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            />
          </PolaroidFrame>
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: shouldReduceMotion ? 0 : yRightC, rotate: 6 }}
          className="pointer-events-none absolute left-[90.6vw] top-[104.5vw] z-20 w-[30vw] max-w-none select-none"
        >
          <PolaroidFrame
            src="/assets/view3/polaroid-7.webp"
            aspect="aspect-[3/4]"
            imgClassName="object-[50%_35%]"
          />
        </motion.div>
      </div>

      {/* Closing hashtag on the darkened lower planks */}
      <Reveal className="relative z-20 mt-auto px-4 pb-[13vw] text-left text-white">
        <p className="whitespace-nowrap font-sans text-[clamp(0.5rem,3.15vw,1.1rem)] font-normal leading-snug tracking-[-0.01em] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
          &quot;#<strong className="font-bold">Every</strong>
          <strong className="font-bold">Journey</strong>Deserves
          <strong className="font-bold">A</strong>
          <strong className="font-bold">Beautiful</strong>
          <strong className="font-bold">Interlude</strong>
        </p>
        <p className="mt-1.5 font-sans text-[clamp(0.5rem,3.45vw,1.2rem)] font-normal leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
          Frontiers <strong className="font-bold">2027</strong>
        </p>
      </Reveal>
    </section>
  );
}

export default SectionStay03c;
