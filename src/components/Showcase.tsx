import { LINKS } from '@constants';
import Image from 'next/image';
import Link from 'next/link';
import React, {
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { GALLERY_IMAGES } from '../assets/gallery';
import gallery from '../gallery.json';
import { Modal } from './common';
import type { RenderMode } from './gallery';

type ExampleId = 'split' | 'modes';

const { renderModes }: { renderModes: RenderMode[] } = gallery;

const EXAMPLES: { id: ExampleId; label: string; subtitle: string }[] = [
  { id: 'split', label: 'Split comparison', subtitle: 'rt -l0 vs rtedge' },
  { id: 'modes', label: 'Mode inspector', subtitle: '4 raytrace modes' },
];

const ABOUT_TOPICS = [
  {
    id: 'why',
    label: 'Why Develop BRL-CAD?',
    modalTitleKey: 'ABOUT.ABOUT_1.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_1.DESCRIPTION',
  },
  {
    id: 'history',
    label: 'History & Vision',
    modalTitleKey: 'ABOUT.ABOUT_2.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_2.DESCRIPTION',
  },
  {
    id: 'strengths',
    label: 'Key Strengths',
    modalTitleKey: 'ABOUT.ABOUT_3.FULL_TITLE',
    modalBodyKey: 'ABOUT.ABOUT_3.DESCRIPTION',
  },
  {
    id: 'contribute',
    label: 'Want to Contribute?',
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
  const activePointerIdRef = useRef<number | null>(null);
  const [selectedModeId, setSelectedModeId] = useState(renderModes[0].id);
  const [modalTopicIdx, setModalTopicIdx] = useState<number | null>(null);

  useEffect(() => () => {
    activePointerIdRef.current = null;
  }, [activeExample]);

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
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== event.pointerId) {
      return;
    }
    activePointerIdRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore capture errors for synthetic or already-released pointers.
    }
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    activePointerIdRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Capture may already be released on cancel or lostpointercapture.
    }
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
              aria-label="Choose interactive showcase example"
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
                    <span>{example.label}</span>
                    <small>{example.subtitle}</small>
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
                    onLostPointerCapture={handlePointerEnd}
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
                      Shaded <code>rt -l0</code>
                    </span>
                    <span
                      className={`showcase-badge showcase-badge--right${split >= 92 ? ' showcase-badge--muted' : ''}`}
                    >
                      Edges <code>rtedge</code>
                    </span>
                  </div>
                </div>

                <div className="showcase-controls">
                  <div className="showcase-slider-row">
                    <div className="showcase-slider-header">
                      <label htmlFor={sliderId}>Divider position</label>
                      <output htmlFor={sliderId} className="showcase-output" aria-hidden="true">
                        {split}% Shaded / {100 - split}% Edges
                      </output>
                    </div>
                    <input
                      id={sliderId}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={split}
                      aria-valuetext={`${split}% Shaded, ${100 - split}% Edges`}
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
                    aria-label="Comparison divider presets"
                  >
                    <button
                      type="button"
                      className={`showcase-preset${split === 100 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 100}
                      onClick={() => applyPreset(100)}
                    >
                      Shaded (100%)
                    </button>
                    <button
                      type="button"
                      className={`showcase-preset${split === 50 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 50}
                      onClick={() => applyPreset(50)}
                    >
                      50 / 50 Split
                    </button>
                    <button
                      type="button"
                      className={`showcase-preset${split === 0 ? ' showcase-preset--active' : ''}`}
                      aria-pressed={split === 0}
                      onClick={() => applyPreset(0)}
                    >
                      Edges (100%)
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
                Static 50 / 50 comparison shown without JavaScript: Shaded (
                <code>rt -l0</code>) on the left, Edges (<code>rtedge</code>) on the right. Enable
                JavaScript for interactive slider controls and raytrace mode tabs.
              </p>
            </noscript>
          </div>

          <div className="showcase-context">
            <p className="showcase-eyebrow">Solid Geometry &amp; Ray Tracing</p>
            <h2 id="showcase-heading">Cornell Box: Shaded, Edges &amp; Diagnostic Modes</h2>
            <p className="showcase-caption">
              Compare lit surfaces (<code>rt -l0</code>) directly against pure geometric edge
              silhouettes (<code>rtedge</code>) revealing the ceiling luminaire&apos;s beveled bezel
              lines and the shadowed right-side block seam, or switch to the Mode Inspector to check
              surface normals (<code>rt -l2</code>) and UV coordinates (<code>rt -l6</code>).
            </p>

            <div className="showcase-links">
              <Link href="/gallery/#gallery-lab-title">Open Rendering Lab &rarr;</Link>
              <Link href={LINKS.ABOUT}>Full About page &rarr;</Link>
            </div>

            <div className="showcase-about">
              <h3>About BRL-CAD</h3>
              <ul className="showcase-about-list">
                {ABOUT_TOPICS.map((topic, idx) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      className="showcase-about-trigger"
                      onClick={() => setModalTopicIdx(idx)}
                    >
                      {topic.label} <span aria-hidden="true">&rarr;</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <p className="showcase-credits">
              Credit: BRL-CAD documentation contributors &middot;{' '}
              <a href={`${LINKS.DOCS_HTML}articles/renderer_showcase.html`}>
                Renderer Showcase (BSD Documentation License)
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
