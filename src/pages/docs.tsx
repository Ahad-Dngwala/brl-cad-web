import { LINKS } from '@constants';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { InfoCard, InfoIntro, PageHeader } from '../components/common';
import { DocsFilters, DocsSearch, useDocsIndex } from '../components/docs';

const STARTS = [
  { key: 'MODEL', path: 'lessons/mged01_creating_primitive_shapes.html' },
  { key: 'FUNDAMENTALS', path: 'books/BRL-CAD_Tutorial_Series-VolumeI.html' },
  { key: 'DEVELOP', path: 'devguides/getting_started_as_contributor.html' },
];

const TOPICS = [
  { category: 'tutorials', path: 'tutorials.html' },
  { category: 'guides', path: 'guides.html' },
  { category: 'modeling', path: 'mann_index.html' },
  { category: 'commands', path: 'man1_index.html' },
  { category: 'developers', path: 'developer.html' },
  { category: 'libraries', path: 'man3_index.html' },
  { category: 'formats', path: 'formats.html' },
  { category: 'books', path: 'catalog.html' },
];

const EMPTY_FILTERS: DocsFilters = { query: '', category: '', language: '' };

const Docs: NextPage = () => {
  const { t } = useTranslation();
  const { state, records } = useDocsIndex();
  const [filters, setFilters] = useState<DocsFilters>(EMPTY_FILTERS);
  const queryRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLElement>(null);

  // Searches are shareable: ?q=...&category=...&language=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({
      query: params.get('q') || '',
      category: params.get('category') || '',
      language: params.get('language') || '',
    });
  }, []);

  const updateFilters = useCallback((next: DocsFilters) => {
    setFilters(next);
    const params = new URLSearchParams();
    if (next.query.trim()) params.set('q', next.query.trim());
    if (next.category) params.set('category', next.category);
    if (next.language) params.set('language', next.language);
    const search = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`,
    );
  }, []);

  // Once the catalog is loaded, a topic filters it in place instead of leaving the page
  const showTopic = (event: React.MouseEvent<HTMLAnchorElement>, category: string) => {
    if (state !== 'ready' || event.button !== 0
      || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    updateFilters({ ...EMPTY_FILTERS, category });
    libraryRef.current?.scrollIntoView();
    queryRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <Head>
        <title>{`${t('DOCS_PAGE.TITLE')} | ${t('TITLE')}`}</title>
        <meta name="description" key="description" content={t('DOCS_PAGE.META')} />
      </Head>
      <PageHeader title={t('DOCS_PAGE.TITLE')} />
      <div className="info-page docs-page">
        <InfoIntro
          eyebrow={t('DOCS_PAGE.EYEBROW')}
          heading={t('DOCS_PAGE.HEADING')}
          lead={t('DOCS_PAGE.LEAD')}
        >
          <a className="info-link" href="#library">
            {t('DOCS_PAGE.SEARCH_JUMP')} <span aria-hidden="true">&rarr;</span>
          </a>
        </InfoIntro>

        <section className="info-section">
          <h2>{t('DOCS_PAGE.START.TITLE')}</h2>
          <div className="info-grid info-grid--three">
            {STARTS.map(({ key, path }) => (
              <InfoCard
                key={key}
                step={t(`DOCS_PAGE.START.${key}.STEP`)}
                title={t(`DOCS_PAGE.START.${key}.TITLE`)}
                link={`${LINKS.DOCS_HTML}${path}`}
                linkName={t(`DOCS_PAGE.START.${key}.LINK`)}
              >
                <p>{t(`DOCS_PAGE.START.${key}.DESCRIPTION`)}</p>
              </InfoCard>
            ))}
          </div>
        </section>

        <section className="info-section">
          <h2>{t('DOCS_PAGE.TOPICS.TITLE')}</h2>
          <div className="docs-topics">
            {TOPICS.map(({ category, path }) => (
              <a
                key={category}
                className="docs-topic"
                href={`${LINKS.DOCS_HTML}${path}`}
                onClick={(event) => showTopic(event, category)}
              >
                <strong>{t(`DOCS_PAGE.TOPICS.${category}.TITLE`)}</strong>
                <span>{t(`DOCS_PAGE.TOPICS.${category}.DESCRIPTION`)}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="info-section info-panel docs-library" id="library" ref={libraryRef}>
          <div className="docs-library-heading">
            <h2>{t('DOCS_PAGE.SEARCH.TITLE')}</h2>
            <Link className="info-link" href={`${LINKS.DOCS_HTML}catalog.html`}>
              {t('DOCS_PAGE.SEARCH.CATALOG')} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
          <DocsSearch
            state={state}
            records={records}
            filters={filters}
            onChange={updateFilters}
            queryRef={queryRef}
          />
        </section>

        <section className="info-section docs-footer">
          <p className="info-note">{t('DOCS_PAGE.FOOTER.ABOUT')}</p>
          <p className="info-note">
            <Link className="info-link" href={`${LINKS.DOCS_HTML}build-manifest.json`}>{t('DOCS_PAGE.FOOTER.MANIFEST')}</Link>
            {' '}&middot;{' '}
            <Link className="info-link" href={`${LINKS.DOCS_FILES}BUILD.md`}>{t('DOCS_PAGE.FOOTER.BUILD')}</Link>
            {' '}&middot;{' '}
            <Link className="info-link" href="/support/">{t('DOCS_PAGE.FOOTER.HELP')}</Link>
          </p>
        </section>
      </div>
    </>
  );
};

export default Docs;
