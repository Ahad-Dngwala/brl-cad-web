import { LINKS } from '@constants';
import Image from 'next/legacy/image';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, RepositoryCard } from './common';

interface IProps { }

const REPOSITORIES = [
  { key: 'BRLCAD', link: LINKS.GIT_BRLCAD },
  { key: 'BEXT', link: LINKS.GIT_BEXT },
];

export const RepositorySection: React.FC<IProps> = () => {
  const { t } = useTranslation();
  return (
    <section className="repository-section">
      <div className="repository-main">
        <Image
          className="repository-main-image"
          alt="brl-cad"
          src="https://github.com/BRL-CAD.png"
          height={500}
          width={500}
          layout="fixed"
        />
        <div className="repository-main-body">
          <h1>{t('PROJECT.TITLE')}</h1>
          <p>{t('PROJECT.DESCRIPTION')}</p>
          <pre className="info-code"><code>git clone https://git.brlcad.org/BRL-CAD/brlcad.git</code></pre>
        </div>
      </div>
      <div className="repository-section-list">
        {REPOSITORIES.map(({ key, link }) => (
          <RepositoryCard
            key={key}
            title={t(`SOURCE_PAGE.REPOSITORIES.${key}.TITLE`)}
            description={t(`SOURCE_PAGE.REPOSITORIES.${key}.DESCRIPTION`)}
            link={link}
            linkName={t(`SOURCE_PAGE.REPOSITORIES.${key}.LINK`)}
          />
        ))}
      </div>
      <Button
        elementType="a"
        className="brl-button--small brl-button--reverse"
        href="/source/"
      >
        {t('PROJECT.BUTTON')}
      </Button>
    </section>
  );
};
