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
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    let active = true;
    const load = () => {
      getParticlesRuntime()
        .then((mod) => {
          if (active) setRuntime(mod);
        })
        .catch(() => {
          // Decorative canvas failure must never break page rendering
        });
    };

    const events: ('pointerdown' | 'keydown' | 'scroll')[] = [
      'pointerdown',
      'keydown',
      'scroll',
    ];
    const onFirstInteraction = () => {
      events.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
      load();
    };
    events.forEach((ev) => {
      window.addEventListener(ev, onFirstInteraction, { once: true, passive: true });
    });

    return () => {
      active = false;
      events.forEach((ev) => window.removeEventListener(ev, onFirstInteraction));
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
