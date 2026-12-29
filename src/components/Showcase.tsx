import { LINKS } from '@constants';
import Image from 'next/image';
import Link from 'next/link';
import React, { useId, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { GALLERY_IMAGES } from '../assets/gallery';
import gallery from '../gallery.json';
import { Modal } from './common';
import type { RenderMode } from './gallery';

type ExampleId = 'split' | 'modes';

const { renderModes }: { renderModes: RenderMode[] } = gallery;

const EXAMPLES: { id: ExampleId; labelKey: string; subtitleKey: string }[] = [
  {
    id: 'split',
    labelKey: 'SHOWCASE.EXAMPLES.SPLIT.LABEL',
    subtitleKey: 'SHOWCASE.EXAMPLES.SPLIT.SUBTITLE',
  },
  {
    id: 'modes',
    labelKey: 'SHOWCASE.EXAMPLES.MODES.LABEL',
    subtitleKey: 'SHOWCASE.EXAMPLES.MODES.SUBTITLE',
  },
];

const ABOUT_TOPICS = [
  {
    id: 'why',
    labelKey: 'SHOWCASE.ABOUT_TOPICS.WHY',
    modalTitleKey: 'ABOUT.ABOUT_1.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_1.DESCRIPTION',
  },
  {
    id: 'history',
    labelKey: 'SHOWCASE.ABOUT_TOPICS.HISTORY',
    modalTitleKey: 'ABOUT.ABOUT_2.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_2.DESCRIPTION',
  },
  {
    id: 'strengths',
    labelKey: 'SHOWCASE.ABOUT_TOPICS.STRENGTHS',
    modalTitleKey: 'ABOUT.ABOUT_3.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_3.DESCRIPTION',
  },
  {
    id: 'contribute',
    labelKey: 'SHOWCASE.ABOUT_TOPICS.CONTRIBUTE',
    modalTitleKey: 'ABOUT.ABOUT_4.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_4.DESCRIPTION',
  },
];

const clampPercent = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export const Showcase: React.FC = () => {
  const { t } = useTranslation();
  const sliderId = useId();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const exampleTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modeTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeExample, setActiveExample] = useState<ExampleId>('split');
  const [split, setSplit] = useState(50);
  const [animateSplit, setAnimateSplit] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedModeId, setSelectedModeId] = useState(renderModes[0].id);
  const [modalTopicIdx, setModalTopicIdx] = useState<number | null>(null);

  const shadedMode = renderModes.find((mode) => mode.id === 'shaded') ?? renderModes[0];
  const edgesMode = renderModes.find((mode) => mode.id === 'edges') ?? renderModes[2];
  const shadedAsset = GALLERY_IMAGES[shadedMode.id];
  const edgesAsset = GALLERY_IMAGES[edgesMode.id];

  const selectedMode = renderModes.find((mode) => mode.id === selectedModeId) ?? renderModes[0];
  const selectedAsset = GALLERY_IMAGES[selectedMode.id];
  const clipInset = `inset(0 0 0 ${split}%)`;

  const updateFromClientX = (clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = clampPercent(((clientX - rect.left) / rect.width) * 100);
    setAnimateSplit(false);
    setSplit((prev) => (prev === next ? prev : next));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
  };

  const applyPreset = (value: number) => {
    setAnimateSplit(true);
    setSplit(value);
  };

  const handleExampleKeyDown = (idx: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % EXAMPLES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + EXAMPLES.length) % EXAMPLES.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = EXAMPLES.length - 1;
    }
    if (nextIdx !== null) {
      event.preventDefault();
      setActiveExample(EXAMPLES[nextIdx].id);
      exampleTabRefs.current[nextIdx]?.focus();
    }
  };

  const handleModeKeyDown = (idx: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % renderModes.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + renderModes.length) % renderModes.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = renderModes.length - 1;
    }
    if (nextIdx !== null) {
      event.preventDefault();
      const nextMode = renderModes[nextIdx];
      setSelectedModeId(nextMode.id);
      const btn = modeTabRefs.current[nextIdx];
      if (btn) {
        btn.focus();
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  };

  return (
    <section id="visual-showcase" className="showcase" aria-labelledby="showcase-heading">
      <div className="showcase-wrap">
        <div className="showcase-grid">
          <div className="showcase-viewer">
            <div
              className="showcase-examples"
              role="tablist"
              aria-label={t('SHOWCASE.EXAMPLES_LABEL')}
            >
              {EXAMPLES.map((example, idx) => {
                const isActive = example.id === activeExample;
                return (
                  <button
                    key={example.id}
                    ref={(el) => {
                      exampleTabRefs.current[idx] = el;
                    }}
                    id={`showcase-example-tab-${example.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`showcase-example-panel-${example.id}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`showcase-example-tab${isActive ? ' showcase-example-tab--active' : ''}`}
                    onClick={() => setActiveExample(example.id)}
                    onKeyDown={(event) => handleExampleKeyDown(idx, event)}
                  >
                    <span>{t(example.labelKey)}</span>
                    <small>{t(example.subtitleKey)}</small>
                  </button>
                );
              })}
            </div>

            {activeExample === 'split' ? (
              <figure
                id="showcase-example-panel-split"
                role="tabpanel"
                aria-labelledby="showcase-example-tab-split"
                className="showcase-figure"
              >
                <div className="showcase-stage">
                  <div
                    ref={frameRef}
                    className={`showcase-split-frame${animateSplit ? ' showcase-split-frame--animated' : ''}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                  >
                    <Image
                      src={shadedAsset}
                      alt={shadedMode.alt}
                      sizes="(max-width: 906px) 100vw, 500px"
                      className="showcase-img showcase-img--base"
                      draggable={false}
                      loading="eager"
                    />
                    <div
                      className="showcase-split-overlay"
                      style={{ WebkitClipPath: clipInset, clipPath: clipInset }}
                    >
                      <Image
                        src={edgesAsset}
                        alt={edgesMode.alt}
                        sizes="(max-width: 906px) 100vw, 500px"
                        className="showcase-img showcase-img--overlay"
                        draggable={false}
                        loading="eager"
                      />
                    </div>

                    <div
                      className="showcase-split-divider"
                      style={{ left: `${split}%` }}
                      aria-hidden="true"
                    >
                      <span className="showcase-split-handle">&harr;</span>
                    </div>

                    <span
                      className={`showcase-badge showcase-badge--left${split <= 8 ? ' showcase-badge--muted' : ''}`}
                    >
                      {t('SHOWCASE.BADGE_SHADED')} <code>rt -l0</code>
                    </span>
                    <span
                      className={`showcase-badge showcase-badge--right${split >= 92 ? ' showcase-badge--muted' : ''}`}
                    >
                      {t('SHOWCASE.BADGE_EDGES')} <code>rtedge</code>
                    </span>
                  </div>
                </div>

                <div className="showcase-controls">
                  <div className="showcase-slider-row">
                    <div className="showcase-slider-header">
                      <label htmlFor={sliderId}>{t('SHOWCASE.SLIDER_LABEL')}</label>
                      <output htmlFor={sliderId} className="showcase-output" aria-hidden="true">
                        {t('SHOWCASE.SLIDER_OUTPUT', { shaded: split, edges: 100 - split })}
                      </output>
                    </div>
                    <input
                      id={sliderId}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={split}
                      aria-valuetext={t('SHOWCASE.SLIDER_VALUE_TEXT', {
                        shaded: split,
                        edges: 100 - split,
                      })}
                      style={{ '--control-value': String(split) } as React.CSSProperties}
                      className="showcase-range"
                      onChange={(event) => {
                        setAnimateSplit(false);
                        setSplit(clampPercent(Number(event.target.value)));
                      }}
                    />
                  </div>

                  <div
                    className="showcase-presets"
                    role="group"
                    aria-label={t('SHOWCASE.PRESETS_LABEL')}
                  >
                    <button
                      type="button"
                      className={`showcase-preset${split === 100 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 100}
                      onClick={() => applyPreset(100)}
                    >
                      {t('SHOWCASE.PRESETS.SHADED')}
                    </button>
                    <button
                      type="button"
                      className={`showcase-preset${split === 50 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 50}
                      onClick={() => applyPreset(50)}
                    >
                      {t('SHOWCASE.PRESETS.SPLIT')}
                    </button>
                    <button
                      type="button"
                      className={`showcase-preset${split === 0 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 0}
                      onClick={() => applyPreset(0)}
                    >
                      {t('SHOWCASE.PRESETS.EDGES')}
                    </button>
                  </div>
                </div>
              </figure>
            ) : (
              <div
                id="showcase-example-panel-modes"
                role="tabpanel"
                aria-labelledby="showcase-example-tab-modes"
                className="showcase-figure"
              >
                <div className="showcase-stage">
                  <figure
                    id={`showcase-mode-panel-${selectedMode.id}`}
                    role="tabpanel"
                    aria-labelledby={`showcase-mode-tab-${selectedMode.id}`}
                    className="showcase-mode-frame"
                  >
                    <Image
                      src={selectedAsset}
                      alt={selectedMode.alt}
                      sizes="(max-width: 906px) 100vw, 500px"
                      className="showcase-img"
                      decoding="async"
                    />
                  </figure>
                </div>

                <div
                  className="showcase-mode-tabs"
                  role="tablist"
                  aria-label="Inspect Cornell-box raytrace render modes"
                >
                  {renderModes.map((mode, idx) => {
                    const isActive = mode.id === selectedMode.id;
                    return (
                      <button
                        key={mode.id}
                        ref={(el) => {
                          modeTabRefs.current[idx] = el;
                        }}
                        id={`showcase-mode-tab-${mode.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`showcase-mode-panel-${mode.id}`}
                        tabIndex={isActive ? 0 : -1}
                        className={`showcase-mode-tab${isActive ? ' showcase-mode-tab--active' : ''}`}
                        onClick={() => setSelectedModeId(mode.id)}
                        onKeyDown={(event) => handleModeKeyDown(idx, event)}
                      >
                        {mode.title}
                      </button>
                    );
                  })}
                </div>

                <div className="showcase-mode-caption" aria-live="polite" aria-atomic="true">
                  <div className="showcase-mode-caption-head">
                    <h3>{selectedMode.title}</h3>
                    <code>{selectedMode.command}</code>
                  </div>
                  <p>{selectedMode.description}</p>
                </div>
              </div>
            )}

            <noscript>
              <p className="showcase-noscript">
                <Trans i18nKey="SHOWCASE.NOSCRIPT" components={{ code: <code /> }} />
              </p>
            </noscript>
          </div>

          <div className="showcase-context">
            <p className="showcase-eyebrow">{t('SHOWCASE.EYEBROW')}</p>
            <h2 id="showcase-heading">{t('SHOWCASE.HEADING')}</h2>
            <p className="showcase-caption">
              <Trans i18nKey="SHOWCASE.CAPTION" components={{ code: <code /> }} />
            </p>

            <div className="showcase-links">
              <Link href="/gallery/#gallery-lab-title">{t('SHOWCASE.RENDERING_LAB_LINK')}</Link>
              <Link href={LINKS.ABOUT}>{t('SHOWCASE.FULL_ABOUT_LINK')}</Link>
            </div>

            <div className="showcase-about">
              <h3>{t('SHOWCASE.ABOUT_HEADING')}</h3>
              <ul className="showcase-about-list">
                {ABOUT_TOPICS.map((topic, idx) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className="showcase-about-trigger"
                      onClick={() => setModalTopicIdx(idx)}
                    >
                      {t(topic.labelKey)} <span aria-hidden="true">&rarr;</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <p className="showcase-credits">
              {t('SHOWCASE.CREDITS_PREFIX')} &middot;{' '}
              <a href={`${LINKS.DOCS_HTML}articles/renderer_showcase.html`}>
                {t('SHOWCASE.CREDITS_LINK')}
              </a>
            </p>
          </div>
        </div>
      </div>

      {modalTopicIdx !== null && (
        <Modal
          title={t(ABOUT_TOPICS[modalTopicIdx].modalTitleKey)}
          onClose={() => setModalTopicIdx(null)}
        >
          <Trans i18nKey={ABOUT_TOPICS[modalTopicIdx].modalBodyKey}>
            -
            <p>
              <b />
            </p>
            <ul>
              <li />
            </ul>
            -
          </Trans>
        </Modal>
      )}
    </section>
  );
};
