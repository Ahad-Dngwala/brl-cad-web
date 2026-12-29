import { particleOptions } from '@constants';
import type { Engine } from '@tsparticles/engine';
import React, { useEffect, useState } from 'react';

type ParticlesRuntime = {
  Particles: typeof import('@tsparticles/react').default;
  ParticlesProvider: typeof import('@tsparticles/react').ParticlesProvider;
  loadParticles: (_engine: Engine) => Promise<void>;
};

// Reuse a single promise across mounts (Main and PageHeader both render this)
let runtimePromise: Promise<ParticlesRuntime> | null = null;

const getParticlesRuntime = () => {
  if (!runtimePromise) {
    runtimePromise = Promise.all([
      import('@tsparticles/react'),
      import('tsparticles'),
    ]).then(([reactMod, tsparticlesMod]) => {
      const loadParticles = async (engine: Engine) => {
        await tsparticlesMod.loadFull(engine);
      };
      return {
        Particles: reactMod.default,
        ParticlesProvider: reactMod.ParticlesProvider,
        loadParticles,
      };
    });
  }
  return runtimePromise;
};

// Animated header background. Keeps the page content unblocked by deferring the
// decorative particle engine until the user interacts (and skips it entirely
// when prefers-reduced-motion: reduce is active).
export const ParticlesBackground: React.FC = () => {
  const [runtime, setRuntime] = useState<ParticlesRuntime | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let active = true;
    let interacted = false;

    const events: ('pointerdown' | 'keydown' | 'scroll')[] = [
      'pointerdown',
      'keydown',
      'scroll',
    ];

    const load = () => {
      getParticlesRuntime()
        .then((mod) => {
          if (active && !mediaQuery?.matches) setRuntime(mod);
        })
        .catch(() => {
          // Decorative canvas failure must never break page rendering
        });
    };

    const onFirstInteraction = () => {
      interacted = true;
      events.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
      if (!mediaQuery?.matches) load();
    };

    const detachInteraction = () => {
      events.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
    };

    const attachInteraction = () => {
      events.forEach((ev) => {
        window.addEventListener(ev, onFirstInteraction, { once: true, passive: true });
      });
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        detachInteraction();
        setRuntime(null);
      } else if (interacted) {
        load();
      } else {
        attachInteraction();
      }
    };

    if (!mediaQuery?.matches) {
      attachInteraction();
    }
    mediaQuery?.addEventListener('change', onMotionChange);

    return () => {
      active = false;
      detachInteraction();
      mediaQuery?.removeEventListener('change', onMotionChange);
    };
  }, []);

  if (!runtime) return null;
  const { Particles, ParticlesProvider, loadParticles } = runtime;
  return (
    <ParticlesProvider init={loadParticles}>
      <Particles id="tsparticles" className="particles" options={particleOptions} />
    </ParticlesProvider>
  );
};
