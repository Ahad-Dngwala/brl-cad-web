import { LINKS } from '@constants';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { Trans, useTranslation } from 'react-i18next';

import { InfoCard, InfoIntro, PageHeader } from '../components/common';

// Shell commands are shown as written, so they stay out of the translations
const COMMANDS = {
  CLONE_BRLCAD: 'git clone https://git.brlcad.org/BRL-CAD/brlcad.git',
  BUILD_BRLCAD: [
    'cmake -S brlcad -B brlcad-build \\',
    '  -DBRLCAD_REPOSITORY_ROOT=https://git.brlcad.org/BRL-CAD',
    'cmake --build brlcad-build',
  ].join('\n'),
  CLONE_BEXT: [
    'git -c url.https://git.brlcad.org/BRL-CAD/.insteadOf=https://github.com/BRL-CAD/ \\',
    '  clone --recurse-submodules https://git.brlcad.org/BRL-CAD/bext.git',
  ].join('\n'),
  UPDATE_BEXT: [
    'git -C bext \\',
    '  -c url.https://git.brlcad.org/BRL-CAD/.insteadOf=https://github.com/BRL-CAD/ \\',
    '  submodule update --init --recursive',
  ].join('\n'),
};

const Command = ({ children }: { children: string }) => (
  <pre className="info-code"><code>{children}</code></pre>
);

const Source: NextPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <Head>
        <title>{`${t('SOURCE_PAGE.TITLE')} | ${t('TITLE')}`}</title>
        <meta name="description" key="description" content={t('SOURCE_PAGE.META')} />
      </Head>
      <PageHeader title={t('SOURCE_PAGE.TITLE')} />
      <div className="info-page">
        <InfoIntro
          eyebrow={t('SOURCE_PAGE.EYEBROW')}
          heading={t('SOURCE_PAGE.HEADING')}
          lead={t('SOURCE_PAGE.LEAD')}
        />

        <div className="info-grid info-section">
          <InfoCard
            title={t('SOURCE_PAGE.REPOSITORIES.BRLCAD.TITLE')}
            link={LINKS.GIT_BRLCAD}
            linkName={t('SOURCE_PAGE.REPOSITORIES.BRLCAD.LINK')}
          >
            <p>{t('SOURCE_PAGE.REPOSITORIES.BRLCAD.DESCRIPTION')}</p>
          </InfoCard>
          <InfoCard
            title={t('SOURCE_PAGE.REPOSITORIES.BEXT.TITLE')}
            link={LINKS.GIT_BEXT}
            linkName={t('SOURCE_PAGE.REPOSITORIES.BEXT.LINK')}
          >
            <p>{t('SOURCE_PAGE.REPOSITORIES.BEXT.DESCRIPTION')}</p>
          </InfoCard>
        </div>

        <section className="info-section" id="clone-brlcad">
          <h2>{t('SOURCE_PAGE.CLONE_BRLCAD.TITLE')}</h2>
          <Command>{COMMANDS.CLONE_BRLCAD}</Command>
          <p>
            <Trans
              i18nKey="SOURCE_PAGE.CLONE_BRLCAD.BUILD"
              components={{ install: <Link className="info-link" href={LINKS.GIT_INSTALL} /> }}
            />
          </p>
          <Command>{COMMANDS.BUILD_BRLCAD}</Command>
        </section>

        <section className="info-section" id="clone-bext">
          <h2>{t('SOURCE_PAGE.CLONE_BEXT.TITLE')}</h2>
          <p>{t('SOURCE_PAGE.CLONE_BEXT.DESCRIPTION')}</p>
          <Command>{COMMANDS.CLONE_BEXT}</Command>
          <p>{t('SOURCE_PAGE.CLONE_BEXT.UPDATE')}</p>
          <Command>{COMMANDS.UPDATE_BEXT}</Command>
          <p>
            <Trans i18nKey="SOURCE_PAGE.CLONE_BEXT.SEPARATE" components={{ code: <code /> }} />
          </p>
        </section>

        <section className="info-section info-panel" id="contribute">
          <h2>{t('SOURCE_PAGE.CONTRIBUTE.TITLE')}</h2>
          <p>
            <Trans
              i18nKey="SOURCE_PAGE.CONTRIBUTE.DESCRIPTION"
              components={{ support: <Link className="info-link" href="/support/" /> }}
            />
          </p>
          <p className="info-note">
            <Link className="info-link" href={LINKS.DOWNLOAD}>{t('SOURCE_PAGE.CONTRIBUTE.DOWNLOADS')}</Link>
            {' '}&middot;{' '}
            <Link className="info-link" href={LINKS.GIT_ALL}>{t('SOURCE_PAGE.CONTRIBUTE.ALL')}</Link>
          </p>
        </section>
      </div>
    </>
  );
};

export default Source;
