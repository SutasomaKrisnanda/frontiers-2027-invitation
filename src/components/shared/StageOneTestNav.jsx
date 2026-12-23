import { ArrowRight } from 'lucide-react';

const VIEWS = [
  { id: 'view1', label: 'View 1' },
  { id: 'view2', label: 'View 2' },
  { id: 'view3', label: 'View 3' },
];

/**
 * Temporary Stage-1 Navigation Bar for testing SPA view transitions
 * (`view1` <-> `view2` <-> `view3`) without changing the browser URL.
 */
export function StageOneTestNav({ activeView, onNavigate }) {
  return (
    <nav
      aria-label="Navigasi Sementara Pengujian Tahap 1"
      className="fixed top-3 right-3 z-50 flex items-center gap-1 rounded-full bg-wood-dark/80 backdrop-blur-md px-2 py-1 shadow-lg border border-white/20 text-[11px]"
    >
      <span className="hidden xs:inline-block px-1.5 font-medium text-paper-cream/75 select-none">
        Uji:
      </span>

      {VIEWS.map((view) => {
        const isActive = activeView === view.id;
        return (
          <button
            key={view.id}
            type="button"
            onClick={() => onNavigate(view.id)}
            className={`rounded-full px-2.5 py-1 font-semibold transition cursor-pointer ${
              isActive
                ? 'bg-blush-pill text-wax-seal shadow-sm'
                : 'text-paper-cream/85 hover:text-white hover:bg-white/10'
            }`}
          >
            {view.label}
          </button>
        );
      })}

      {activeView === 'view1' && (
        <button
          type="button"
          onClick={() => onNavigate('view2')}
          title="Langsung uji perpindahan ke View 2"
          className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-paper-cream/95 text-wax-seal px-2.5 py-1 font-semibold hover:bg-white transition cursor-pointer"
        >
          <span>Ke View 2</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </nav>
  );
}

export default StageOneTestNav;
