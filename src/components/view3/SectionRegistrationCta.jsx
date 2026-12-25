import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CalendarClock } from 'lucide-react';
import { Reveal } from '../shared/Reveal';
import {
  REGISTRATION_DEADLINE_DATE,
  REGISTRATION_DEADLINE_TIME,
  REGISTRATION_STUB_DATE,
  REGISTRATION_URL,
} from '../../config/registration';
import { useRegistrationStatus } from '../../hooks/useRegistrationStatus';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function pad2(value) {
  return String(value).padStart(2, '0');
}

/**
 * Formats the remaining time until the registration deadline in Indonesian,
 * e.g. "5 hari 04 jam 12 mnt" or "3 jam 07 mnt".
 */
function formatRemaining(remainingMs) {
  const totalMinutes = Math.floor(remainingMs / 60000);
  if (totalMinutes < 1) return 'kurang dari 1 menit';

  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days} hari ${pad2(hours)} jam ${pad2(minutes)} mnt`;
  }
  return `${hours} jam ${pad2(minutes)} mnt`;
}

/**
 * Registration CTA bridge between Zona C (03c) and Zona D (03d).
 *
 * Styled as a scrapbook "boarding pass" ticket pinned on the dark wood seam:
 * - Before the deadline: shows the "Daftar Sekarang" pill (opens the Google
 *   Form in a new tab) plus the 23.59 WITA cutoff and a live countdown.
 * - At/after the deadline: the link is removed from the DOM and the ticket
 *   flips live to a stamped "Pendaftaran Ditutup" state.
 */
export function SectionRegistrationCta() {
  const shouldReduceMotion = useReducedMotion();
  const { isOpen, remainingMs } = useRegistrationStatus();

  const stateMotion = {
    initial: { opacity: 0, y: shouldReduceMotion ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: shouldReduceMotion ? 0 : -8 },
    transition: {
      duration: shouldReduceMotion ? 0.15 : 0.35,
      ease: EASE_SMOOTH,
    },
  };

  return (
    <section
      id="zona-pendaftaran"
      aria-labelledby="view3-registration-title"
      className="relative z-10 w-full overflow-x-clip px-4 pb-[17vw] pt-[2vw]"
      style={{
        // Seamless seam: ends on the exact top colour of Zona D (#110d0b).
        background:
          'linear-gradient(180deg, #150e0a 0%, #13100d 35%, #0f0c0a 72%, #110d0b 100%)',
      }}
    >
      {/* Subtle blush glow so the cream ticket lifts off the dark wood */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 55% at 50% 46%, rgba(214,136,155,0.18) 0%, rgba(214,136,155,0) 70%)',
        }}
      />

      <Reveal className="relative z-10" y={30} amount={0.25}>
        <div className="relative mx-auto w-full max-w-[342px] rotate-[-1.5deg]">
          {/* Red push-pin holding the ticket to the wooden seam */}
          <img
            src="/assets/shared/pin-red.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            loading="lazy"
            className="pointer-events-none absolute -top-[13px] left-1/2 z-30 w-8 max-w-none -translate-x-1/2 rotate-[6deg] select-none drop-shadow-[0_4px_5px_rgba(0,0,0,0.5)]"
          />

          {/* Scrapbook washi tapes */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-3 -top-[7px] z-20 h-[16px] w-[62px] -rotate-[30deg] bg-[#E8D4AC]/95 shadow-[0_2px_4px_rgba(40,25,10,0.28)]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.3) 0 4px, transparent 4px 9px)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 top-[2px] z-20 h-[14px] w-[48px] rotate-[32deg] bg-[#F2A3B7]/95 shadow-[0_2px_4px_rgba(40,25,10,0.28)]"
          />

          <div
            style={{
              filter:
                'drop-shadow(0 20px 26px rgba(0,0,0,0.55)) drop-shadow(0 6px 10px rgba(0,0,0,0.4))',
            }}
          >
            <article className="ticket-perforated relative bg-paper-cream">
              {/* Main ticket body */}
              <div className="px-5 pb-4 pt-9 text-center xs:px-7 xs:pt-10">
                <AnimatePresence mode="wait" initial={false}>
                  {isOpen ? (
                    <motion.div key="open" {...stateMotion}>
                      <p className="font-sans text-[0.6rem] font-bold uppercase leading-none tracking-[0.2em] text-blush-deep">
                        Pendaftaran Peserta
                      </p>
                      <h2
                        id="view3-registration-title"
                        className="mt-2.5 font-sans text-[clamp(1.65rem,7.8vw,2.35rem)] font-extrabold leading-[1.05] tracking-[-0.025em] text-[#1D1919]"
                      >
                        Siap Berangkat?
                      </h2>
                      <p className="mx-auto mt-2 max-w-[250px] font-sans text-[0.8rem] font-medium leading-[1.5] text-mocha-text">
                        Isi formulir pendaftaran sebelum tiket keberangkatan
                        ditutup.
                      </p>

                      <p className="mt-3.5 flex items-center justify-center gap-1.5 font-sans text-[0.76rem] font-semibold leading-tight text-wax-seal">
                        <CalendarClock
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-blush-deep"
                          strokeWidth={2.2}
                        />
                        <span>
                          Ditutup {REGISTRATION_DEADLINE_DATE}{' '}
                          <span className="whitespace-nowrap">
                            · {REGISTRATION_DEADLINE_TIME}
                          </span>
                        </span>
                      </p>

                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blush-bg px-3 py-1 font-sans text-[0.72rem] font-semibold leading-none text-wax-seal ring-1 ring-[#EBB9C4]">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full bg-heart-red ${
                            shouldReduceMotion ? '' : 'animate-pulse'
                          }`}
                        />
                        Sisa {formatRemaining(remainingMs)}
                      </p>

                      <div className="mt-4 flex justify-center">
                        <motion.a
                          href={REGISTRATION_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Daftar Sekarang — membuka formulir pendaftaran di tab baru"
                          whileTap={
                            shouldReduceMotion ? undefined : { scale: 0.96 }
                          }
                          className="group relative inline-flex h-[50px] w-full max-w-[248px] cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full border border-white/70 bg-blush-pill px-6 font-sans text-[1.05rem] font-bold tracking-[0.01em] text-wax-seal shadow-pill transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6889B] focus-visible:ring-offset-2 focus-visible:ring-offset-paper-cream"
                        >
                          {/* Same botanical accent as the View 1 "Open" pill */}
                          <img
                            src="/assets/view1/btn-flower-accent.png"
                            alt=""
                            aria-hidden="true"
                            draggable="false"
                            loading="lazy"
                            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-90 transition-transform duration-300 group-hover:scale-105"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EBB9C4]/85 via-[#EBB9C4]/50 to-transparent"
                          />
                          <span className="relative z-10">Daftar Sekarang</span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="relative z-10 h-[19px] w-[19px]"
                            strokeWidth={2.6}
                          />
                        </motion.a>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="closed" {...stateMotion}>
                      <p className="font-sans text-[0.6rem] font-bold uppercase leading-none tracking-[0.2em] text-mocha-text">
                        Frontiers 2027
                      </p>
                      <p className="mx-auto mt-3 inline-block -rotate-[5deg] rounded-md border-[3px] border-[#D96B6B] px-3 py-1 font-sans text-[0.78rem] font-extrabold uppercase leading-none tracking-[0.16em] text-heart-red">
                        Pendaftaran Ditutup
                      </p>
                      <h2
                        id="view3-registration-title"
                        className="mt-3 font-sans text-[clamp(1.35rem,6vw,1.8rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#1D1919]"
                      >
                        Sampai Jumpa di Frontiers 2027
                      </h2>
                      <p className="mx-auto mt-2 max-w-[250px] font-sans text-[0.8rem] font-medium leading-[1.5] text-mocha-text">
                        Terima kasih, pendaftaran peserta Frontiers 2027 telah
                        ditutup.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Tear-off perforation + ticket stub */}
              <span
                aria-hidden="true"
                className="absolute bottom-[54px] left-3 right-3 border-t border-dashed border-[#9E7E63]/40"
              />
              <div className="flex h-[54px] items-center justify-between px-5 xs:px-6">
                <span className="inline-flex items-baseline font-serif font-bold leading-none text-wax-seal">
                  <span className="mr-[-0.06em] translate-y-[0.06em] font-script text-[1.5rem] font-normal leading-none text-blush-deep">
                    F
                  </span>
                  <span className="text-[0.78rem] tracking-[-0.01em]">
                    rontiers <span className="font-extrabold">2027</span>
                  </span>
                </span>
                <span className="text-right font-sans text-[0.56rem] font-semibold uppercase leading-[1.45] tracking-[0.16em] text-mocha-text">
                  {isOpen ? (
                    <>
                      Tiket Keberangkatan
                      <br />
                      {REGISTRATION_STUB_DATE}
                    </>
                  ) : (
                    <>
                      See You in
                      <br />
                      Frontiers 2027
                    </>
                  )}
                </span>
              </div>
            </article>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default SectionRegistrationCta;
