import React from 'react';

import { RenderMode } from './utils';

interface IProps {
  modes: RenderMode[];
  selectedId: string;
  onSelect: (_modeId: string) => void;
  controlsLabel: string;
  controlsClassName: string;
  buttonClassName?: string;
  activeButtonClassName?: string;
}

// Shared raytrace render-mode selector used by GalleryLab and Showcase
export const RenderModeControls: React.FC<IProps> = ({
  modes,
  selectedId,
  onSelect,
  controlsLabel,
  controlsClassName,
  buttonClassName,
  activeButtonClassName,
}) => (
  <div className={controlsClassName} role="group" aria-label={controlsLabel}>
    {modes.map((mode) => {
      const isActive = mode.id === selectedId;
      const classes = [
        buttonClassName,
        isActive && activeButtonClassName,
      ].filter(Boolean).join(' ') || undefined;
      return (
        <button
          key={mode.id}
          type="button"
          aria-pressed={isActive}
          className={classes}
          onClick={() => onSelect(mode.id)}
        >
          {mode.title}
        </button>
      );
    })}
  </div>
);
