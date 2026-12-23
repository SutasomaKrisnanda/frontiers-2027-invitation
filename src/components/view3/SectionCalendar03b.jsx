import { motion, useReducedMotion } from 'framer-motion';
import { Reveal } from '../shared/Reveal';
import { FallingPetals } from '../view1/FallingPetals';
import { PolaroidFrame } from './PolaroidFrame';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const HEART_PATH =
  'M14 50 C 5 43, 3 31, 9 22 C 15 13, 27 14, 33 25 C 37 13, 47 6, 55 10 C 63 14, 64 26, 58 37 C 52 48, 41 55, 33 68';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

// Januari 2027 (1 Januari jatuh pada hari Jumat)
const CALENDAR_ROWS = [
  [
    { day: 28, muted: true },
    { day: 29, muted: true },
    { day: 30, muted: true },
    { day: 31, muted: true },
    { day: 1 },
    { day: 2 },
    { day: 3, heart: true },
  ],
  [
    { day: 4, heart: true },
    { day: 5 },
    { day: 6 },
    { day: 7 },
    { day: 8 },
    { day: 9 },
    { day: 10 },
  ],
  [11, 12, 13, 14, 15, 16, 17].map((day) => ({ day })),
  [18, 19, 20, 21, 22, 23, 24].map((day) => ({ day })),
  [25, 26, 27, 28, 29, 30, 31].map((day) => ({ day })),
  [1, 2, 3, 4, 5, 6, 7].map((day) => ({ day, muted: true })),
];

/**
 * Hand-drawn heart outline that draws itself around date 3 & 4
 * (pathLength 0 -> 1, 800ms) once the calendar enters the viewport.
 */
function HeartCircle({ delay = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  const restState = { pathLength: 1, opacity: 1 };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 72"
      fill="none"
      className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[176%] w-[150%] max-w-none -translate-x-1/2 -translate-y-[54%] overflow-visible"
    >
      <motion.path
        d={HEART_PATH}
        stroke="#D96B6B"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={
          shouldReduceMotion ? restState : { pathLength: 0, opacity: 0 }
        }
        whileInView={restState}
        viewport={{ once: true, amount: 0.6 }}
        transition={{
          pathLength: { duration: 0.8, ease: EASE_SMOOTH, delay },
          opacity: { duration: 0.15, ease: 'linear', delay },
        }}
      />
    </svg>
  );
}

/**
 * Zona B — Kalender Acara (03b)
 * Grass field + falling petals, "Refreshing yuks!" invitation text, scalloped
 * Januari 2027 stamp calendar with heart-marked dates 3 & 4, and the slanted
 * wooden plank edge that blends into Zona C.
 */
export function SectionCalendar03b() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="zona-b"
      aria-labelledby="view3-calendar-title"
      className="relative z-10 w-full overflow-x-clip bg-grass-base pb-0 pt-[15vw]"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(35,62,6,0.34) 0%, rgba(40,70,8,0.06) 20%, rgba(40,70,8,0) 46%, rgba(26,48,4,0.3) 100%), url('/assets/shared/bg-grass-tile.webp')",
        backgroundSize: 'cover, 420px auto',
        backgroundPosition: 'center, center top',
        backgroundRepeat: 'no-repeat, repeat',
      }}
    >
      {/* Top foliage corners for a continuous botanical frame from Zona A */}
      <img
        src="/assets/view3/leaves-divider.png"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        className="pointer-events-none absolute -top-[3vw] left-[-14%] z-0 w-[64%] rotate-180 select-none drop-shadow-[0_5px_8px_rgba(15,30,3,0.35)]"
      />
      <img
        src="/assets/view3/leaves-divider.png"
        alt=""
        aria-hidden="true"
        draggable="false"
        loading="lazy"
        className="pointer-events-none absolute -top-[6vw] right-[-18%] z-0 w-[48%] -scale-x-100 rotate-180 select-none opacity-85 drop-shadow-[0_5px_8px_rgba(15,30,3,0.3)]"
      />

      {/* Falling pink petals over the grass */}
      <FallingPetals />

      <div className="relative z-20 px-5">
        <Reveal
          as="h2"
          id="view3-calendar-title"
          className="text-center font-sans text-[clamp(2.05rem,10.4vw,3.2rem)] font-bold leading-none tracking-[-0.025em] text-white drop-shadow-[0_3px_7px_rgba(22,40,5,0.55)]"
        >
          Refreshing yuks!
        </Reveal>

        <Reveal
          as="p"
          delay={0.1}
          className="mx-auto mt-5 max-w-[420px] px-1 font-sans text-[clamp(1.06rem,5.2vw,1.45rem)] font-normal leading-[1.38] text-white drop-shadow-[0_2px_6px_rgba(22,40,5,0.6)]"
        >
          Kami mengundang seluruh Fungsionaris untuk menghadiri{' '}
          <strong className="font-bold">Frontiers 2027</strong>
        </Reveal>

        {/* Kalender perangko — Januari 2027 */}
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 28, scale: 0.96 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: shouldReduceMotion ? 0.25 : 0.95,
            ease: EASE_SMOOTH,
          }}
          className="relative z-10 mx-auto mt-7 w-[90%] max-w-[400px] drop-shadow-[0_16px_22px_rgba(16,30,4,0.48)]"
        >
          <div className="stamp-edge bg-[#F7F3EC] px-[7%] pb-7 pt-6">
            <div className="flex items-end justify-between">
              <span className="font-sans text-[clamp(1.75rem,8.4vw,2.15rem)] font-extrabold leading-none tracking-[-0.02em] text-[#1D1A1A]">
                Januari
              </span>
              <span className="pb-[3px] font-sans text-[clamp(1rem,4.8vw,1.2rem)] font-medium leading-none text-[#A5856B]">
                2027
              </span>
            </div>

            <div className="mt-2.5 h-px w-full bg-[#BFA58F]/70" />

            <div role="grid" aria-label="Kalender Januari 2027" className="mt-3">
              <div role="row" className="grid grid-cols-7 text-center">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    role="columnheader"
                    className={`py-1 font-sans text-[clamp(0.76rem,3.7vw,0.9rem)] font-semibold leading-none ${
                      day === 'Min' ? 'text-[#DE7C52]' : 'text-[#9E7E63]'
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="mt-2 space-y-[7px]">
                {CALENDAR_ROWS.map((row, rowIndex) => (
                  <div
                    key={rowIndex}
                    role="row"
                    className="grid grid-cols-7 items-center text-center"
                  >
                    {row.map((cell, colIndex) => {
                      const isWeekend = colIndex >= 5;
                      const colorClass = cell.muted
                        ? 'text-[#CEC5BF]'
                        : isWeekend
                          ? 'text-[#DD7B50]'
                          : 'text-[#9E7E63]';

                      return (
                        <div
                          key={`${rowIndex}-${colIndex}`}
                          role="gridcell"
                          aria-label={
                            cell.muted
                              ? undefined
                              : `${cell.day} Januari 2027`
                          }
                          className="relative flex h-[34px] items-center justify-center"
                        >
                          {cell.heart && (
                            <HeartCircle
                              delay={cell.day === 3 ? 0.35 : 0.55}
                            />
                          )}
                          <span
                            className={`relative z-20 font-sans text-[clamp(0.95rem,4.4vw,1.08rem)] font-bold leading-none ${colorClass}`}
                          >
                            {cell.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <p className="sr-only">
              Acara ditandai pada tanggal 3 dan 4 Januari 2027.
            </p>
          </div>
        </motion.div>
      </div>

      {/* Slanted wooden edge bridging into Zona C */}
      <div className="relative z-20 mt-6">
        <img
          src="/assets/view3/wood-edge-divider.png"
          alt=""
          aria-hidden="true"
          draggable="false"
          loading="lazy"
          decoding="async"
          className="pointer-events-none -mb-px block w-full select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[16%] left-3 z-30 w-[27%] max-w-[112px] select-none"
        >
          <PolaroidFrame
            src="/assets/view3/polaroid-5.webp"
            aspect="aspect-[4/3]"
            className="rotate-[-8deg]"
          >
            <img
              src="/assets/shared/pin-red.png"
              alt=""
              aria-hidden="true"
              draggable="false"
              className="absolute -right-1 -top-3 h-6 w-6 rotate-12 drop-shadow-[0_3px_4px_rgba(0,0,0,0.35)]"
            />
          </PolaroidFrame>
        </div>
      </div>
    </section>
  );
}

export default SectionCalendar03b;
