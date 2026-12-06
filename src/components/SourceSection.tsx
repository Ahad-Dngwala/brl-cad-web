import { LINKS } from '@constants';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from './common';

// Each command is one prompt; continuation lines follow the trailing backslash
const COMMANDS = [
  ['git clone https://git.brlcad.org/BRL-CAD/brlcad.git'],
  ['cmake -S brlcad -B brlcad-build \\', '  -DBRLCAD_REPOSITORY_ROOT=https://git.brlcad.org/BRL-CAD'],
  ['cmake --build brlcad-build'],
];

export const SourceSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="source-section">
      <div className="source-section-inner">
        <div className="source-section-text">
          <p className="source-section-eyebrow">{t('PROJECT.EYEBROW')}</p>
          <h2>{t('PROJECT.TITLE')}</h2>
          <p>{t('PROJECT.DESCRIPTION')}</p>
          <div className="source-section-actions">
            <Button elementType="a" href="/source/" className="brl-button--small brl-button--reverse">
              {t('PROJECT.BUTTON')}
            </Button>
            <Link className="source-section-link" href={LINKS.ABOUT}>
              {t('PROJECT.ABOUT')} <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link className="source-section-link" href={LINKS.GIT_BRLCAD}>
              {t('PROJECT.BROWSE')} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <figure className="source-terminal" aria-label={t('PROJECT.TERMINAL')}>
          <div className="source-terminal-bar" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <pre>
            <code>
              {COMMANDS.map((lines) => (
                <span className="source-terminal-command" key={lines[0]}>
                  <span className="source-terminal-prompt" aria-hidden="true">$ </span>
                  {lines.join('\n')}
                </span>
              ))}
            </code>
          </pre>
        </figure>
      </div>
    </section>
  );
};
