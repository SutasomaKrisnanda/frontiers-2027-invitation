import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useViewportGate } from './hooks/useViewportGate';
import { useGuestName } from './hooks/useGuestName';
import { useAudioManager } from './hooks/useAudioManager';
import { DesktopQRGate } from './components/gate/DesktopQRGate';
import { CoverEnvelopeView } from './components/view1/CoverEnvelopeView';
import { VoiceNoteView } from './components/view2/VoiceNoteView';
import { LongLetterView } from './components/view3/LongLetterView';
import { AudioController } from './components/shared/AudioController';
import { StageOneTestNav } from './components/shared/StageOneTestNav';

const VIEW_TRANSITION_EASE = [0.22, 1, 0.36, 1];

export default function App() {
  const { isMobileViewport, viewportWidth } = useViewportGate(540);
  const { guestName, hasCustomGuest, roleLabel } = useGuestName(
    'Fungsionaris Hermestha'
  );
  const {
    voiceRef,
    unlockAudio,
    stopAllAudio,
    duckBgm,
    startBgm,
    stopBgm,
    toggleBgm,
    stopVoiceNote,
    isBgmPlaying,
    isBgmMuted,
  } = useAudioManager();
  const shouldReduceMotion = useReducedMotion();

  // Pure React SPA View State ('view1' | 'view2' | 'view3') — keeps ?to= URL intact
  const [activeView, setActiveView] = useState('view1');
  const [view1InstanceKey, setView1InstanceKey] = useState(0);

  // Never let mobile audio keep playing when Desktop/Tablet QR Gate takes over
  useEffect(() => {
    if (!isMobileViewport) {
      stopAllAudio();
    }
  }, [isMobileViewport, stopAllAudio]);

  const handleNavigate = useCallback(
    (nextView) => {
      if (nextView === 'view1') {
        // Reset all audio and replay the envelope opening on next visit
        stopAllAudio();
        setView1InstanceKey((prev) => prev + 1);
      } else if (nextView === 'view2') {
        // Returning from View 3: fade BGM out so the voice note stays clear
        stopBgm();
      } else if (nextView === 'view3') {
        // Voice note finished or skipped: stop it, then fade BGM in (0.6)
        stopVoiceNote();
        startBgm();
      }

      setActiveView(nextView);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [stopAllAudio, stopBgm, stopVoiceNote, startBgm]
  );

  // Desktop / Tablet Gate (> 540px): Unmounts mobile invitation views & audio
  if (!isMobileViewport) {
    return (
      <DesktopQRGate
        guestName={guestName}
        hasCustomGuest={hasCustomGuest}
        viewportWidth={viewportWidth}
      />
    );
  }

  const pageVariants = {
    initial: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 12, scale: 0.992 },
    animate: shouldReduceMotion
      ? { opacity: 1 }
      : { opacity: 1, y: 0, scale: 1 },
    exit: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: -10, scale: 1.006 },
  };

  return (
    <div className="relative w-full min-h-[100svh] max-w-[540px] mx-auto overflow-x-hidden bg-blush-bg">
      {/* Temporary Stage-1 Navigation Control for testing View transitions */}
      <StageOneTestNav activeView={activeView} onNavigate={handleNavigate} />

      <AnimatePresence mode="wait" initial={false}>
        {activeView === 'view1' && (
          <motion.main
            key={`view1-${view1InstanceKey}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5, ease: VIEW_TRANSITION_EASE }}
            className="w-full min-h-[100svh]"
          >
            <CoverEnvelopeView
              guestName={guestName}
              hasCustomGuest={hasCustomGuest}
              roleLabel={roleLabel}
              onUnlockAudio={unlockAudio}
              onEnvelopeOpened={() => handleNavigate('view2')}
            />
          </motion.main>
        )}

        {activeView === 'view2' && (
          <motion.main
            key="view2"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5, ease: VIEW_TRANSITION_EASE }}
            className="w-full min-h-[100svh]"
          >
            <VoiceNoteView
              voiceRef={voiceRef}
              onBeforeVoicePlay={duckBgm}
              onNavigate={handleNavigate}
            />
          </motion.main>
        )}

        {activeView === 'view3' && (
          <motion.main
            key="view3"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5, ease: VIEW_TRANSITION_EASE }}
            className="w-full min-h-[100svh]"
          >
            <LongLetterView guestName={guestName} onNavigate={handleNavigate} />
          </motion.main>
        )}
      </AnimatePresence>

      {/* Floating BGM equalizer controller for View 3 */}
      <AnimatePresence>
        {activeView === 'view3' && (
          <AudioController
            isPlaying={isBgmPlaying}
            isMuted={isBgmMuted}
            onToggle={toggleBgm}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
