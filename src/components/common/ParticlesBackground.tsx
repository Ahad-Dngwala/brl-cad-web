import { particleOptions } from '@constants';
import type { Engine } from '@tsparticles/engine';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import React from 'react';
import { loadFull } from 'tsparticles';

// The provider runs this once per app and requires the same function every time
const loadParticles = async (engine: Engine) => {
  await loadFull(engine);
};

// Animated header background. The provider renders nothing until the engine has
// loaded, so it only wraps the canvas and never holds back the page content.
export const ParticlesBackground: React.FC = () => (
  <ParticlesProvider init={loadParticles}>
    <Particles id="tsparticles" className="particles" options={particleOptions} />
  </ParticlesProvider>
);
