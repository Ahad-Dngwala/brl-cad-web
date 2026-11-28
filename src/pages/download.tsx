import { formatDate, LINKS, releaseNotesLink } from '@constants';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { Trans, useTranslation } from 'react-i18next';

import { InfoIntro, PageHeader } from '../components/common';
import releases from '../releases.json';

// Sizes use decimal megabytes (1 MB = 1,000,000 bytes), as file managers do
const formatSize = (bytes: number) => (bytes / 1e6).toFixed(1);

const releaseId = (version: string) => `release-${version.replace(/\./g, '-')}`;

const Download: NextPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <Head>
        <title>{`${t('DOWNLOAD_PAGE.TITLE')} | ${t('TITLE')}`}</title>
        <meta name="description" key="description" content={t('DOWNLOAD_PAGE.META')} />
      </Head>
      <PageHeader title={t('DOWNLOAD_PAGE.TITLE')} />
      <div className="info-page download-page">
        <InfoIntro
          eyebrow={t('DOWNLOAD_PAGE.EYEBROW')}
          heading={t('DOWNLOAD_PAGE.HEADING')}
          lead={t('DOWNLOAD_PAGE.LEAD')}
        >
          <p>
            <Trans
              i18nKey="DOWNLOAD_PAGE.SOURCE"
              components={{ source: <Link className="info-link" href="/source/" /> }}
            />
          </p>
          <nav className="download-jump" aria-label={t('DOWNLOAD_PAGE.JUMP')}>
            <span>{t('DOWNLOAD_PAGE.JUMP')}</span>
            {releases.map(({ version }) => (
              <a key={version} className="info-link" href={`#${releaseId(version)}`}>{version}</a>
            ))}
          </nav>
        </InfoIntro>

        {releases.map(({
          version, date, downloads, files,
        }, index) => (
          <section
            key={version}
            className="info-section download-release"
            id={releaseId(version)}
            aria-labelledby={`${releaseId(version)}-heading`}
          >
            <div className="download-release-heading">
              <p className="info-eyebrow">
                {index === 0 && <>{t('DOWNLOAD_PAGE.LATEST')} &middot; </>}
                <time dateTime={date}>{formatDate(date)}</time>
              </p>
              <h2 id={`${releaseId(version)}-heading`}>{t('DOWNLOAD_PAGE.RELEASE', { version })}</h2>
              <p>
                {downloads}{' '}
                <Link className="info-link" href={releaseNotesLink(version)}>
                  {t('DOWNLOAD_PAGE.NOTES')} <span aria-hidden="true">&rarr;</span>
                </Link>
              </p>
            </div>
            <table className="download-table">
              <thead>
                <tr>
                  <th scope="col">{t('DOWNLOAD_PAGE.COLUMNS.FILE')}</th>
                  <th scope="col">{t('DOWNLOAD_PAGE.COLUMNS.PLATFORM')}</th>
                  <th scope="col">{t('DOWNLOAD_PAGE.COLUMNS.SIZE')}</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr key={file.name}>
                    <td>
                      <a className="info-link download-file" href={`${LINKS.DOWNLOAD_FILES}${file.name}`} download>
                        {file.name}
                      </a>
                      <span className="download-note">{file.type}</span>
                    </td>
                    <td>
                      {file.platform}
                      {'arch' in file && <span className="download-note">{file.arch}</span>}
                    </td>
                    <td className="download-size">{t('DOWNLOAD_PAGE.SIZE', { size: formatSize(file.bytes) })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}

        <p className="info-note">
          <Trans
            i18nKey="DOWNLOAD_PAGE.HELP"
            components={{
              docs: <Link className="info-link" href={LINKS.DOCS} />,
              support: <Link className="info-link" href="/support/" />,
            }}
          />
        </p>
      </div>
    </>
  );
};

export default Download;
