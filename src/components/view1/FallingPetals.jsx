import { useReducedMotion } from 'framer-motion';

const PETAL_PARTICLES = [
  { id: 1, left: '6%', duration: '7.4s', delay: '-1.2s', drift: '28px', scale: 0.85, color: '#F7B8C8', rotate: 18 },
  { id: 2, left: '16%', duration: '9.2s', delay: '-4.8s', drift: '-22px', scale: 1.05, color: '#FAD0C4', rotate: -32 },
  { id: 3, left: '27%', duration: '6.8s', delay: '-2.6s', drift: '32px', scale: 0.72, color: '#F293B2', rotate: 45 },
  { id: 4, left: '38%', duration: '8.6s', delay: '-6.1s', drift: '-26px', scale: 0.94, color: '#F9C5D1', rotate: -14 },
  { id: 5, left: '51%', duration: '9.8s', delay: '-0.7s', drift: '24px', scale: 0.78, color: '#FAD4C8', rotate: 62 },
  { id: 6, left: '63%', duration: '7.1s', delay: '-3.9s', drift: '-30px', scale: 1.1, color: '#F49AB7', rotate: -48 },
  { id: 7, left: '74%', duration: '8.3s', delay: '-5.4s', drift: '20px', scale: 0.82, color: '#F8BDCB', rotate: 25 },
  { id: 8, left: '85%', duration: '9.5s', delay: '-2.1s', drift: '-24px', scale: 0.96, color: '#FAD2C8', rotate: -22 },
  { id: 9, left: '93%', duration: '7.7s', delay: '-6.8s', drift: '-18px', scale: 0.75, color: '#F391B0', rotate: 38 },
  { id: 10, left: '44%', duration: '10.2s', delay: '-7.5s', drift: '26px', scale: 0.88, color: '#FBCAD5', rotate: -55 },
];

/**
 * Lightweight 60fps CSS-driven falling petals & botanical overlay for View 1.
 * Respects prefers-reduced-motion automatically.
 */
export function FallingPetals() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-10"
    >
      {/* Static / gently drifting high-res scattered petals frame asset */}
      <img
        src="/assets/shared/petals-overlay.png"
        alt=""
        className={`absolute inset-0 w-full h-full object-cover opacity-85 ${
          shouldReduceMotion ? '' : 'animate-petals-overlay'
        }`}
      />

      {/* Continuous CSS falling sakura/rose petals */}
      {!shouldReduceMotion &&
        PETAL_PARTICLES.map((petal) => (
          <div
            key={petal.id}
            className="absolute top-0 animate-petal-fall"
            style={{
              left: petal.left,
              '--petal-duration': petal.duration,
              '--petal-delay': petal.delay,
              '--petal-drift': petal.drift,
              '--petal-scale': petal.scale,
              '--petal-opacity': 0.88,
            }}
          >
            <svg
              width="20"
              height="24"
              viewBox="0 0 20 24"
              fill="none"
              style={{
                transform: `rotate(${petal.rotate}deg)`,
                filter: 'drop-shadow(0 3px 5px rgba(42, 20, 14, 0.22))',
              }}
            >
              <path
                d="M10 1C5.2 1 1.5 5.8 1.8 11.4C2.1 17.2 6.8 22.6 10 23C13.2 22.6 17.9 17.2 18.2 11.4C18.5 5.8 14.8 1 10 1ZM10 4.2C10.9 5.4 11.8 5.2 12.8 3.9"
                fill={petal.color}
              />
              <path
                d="M10 2.5C6.5 3.2 4.2 7.2 4.8 12.2C5.3 16.5 8.1 20.4 10 21.6"
                stroke="#FFFFFF"
                strokeOpacity="0.42"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </svg>
          </div>
        ))}
    </div>
  );
}

export default FallingPetals;
