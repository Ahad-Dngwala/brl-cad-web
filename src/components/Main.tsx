import { LINKS } from '@constants';
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button, ParticlesBackground } from './common';

interface IProps { }

export const Main: React.FC<IProps> = () => {
  const { t } = useTranslation();
  return (
    <main>
      <ParticlesBackground />
      <div className="main-container">
        <h1>
          <Trans i18nKey="MAIN.TITLE">
            -
            <span />
            -
          </Trans>
        </h1>
        <p>{t('MAIN.TAG')}</p>
        <Button
          elementType="a"
          href={LINKS.IRC_LINK}
          className="main-button"
          target="_blank"
        >
          {t('MAIN.BUTTON')}
        </Button>
      </div>
    </main>
  );
};
