import { LINKS } from '@constants';
import Link from 'next/link';
import React, {
  useEffect, useMemo, useRef, useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { DocsIndexState, DocsRecord, fold } from './useDocsIndex';

export interface DocsFilters {
  query: string;
  category: string;
  language: string;
}

export const DOCS_CATEGORIES = [
  'tutorials', 'guides', 'books', 'modeling', 'commands',
  'developers', 'libraries', 'formats', 'presentations', 'overview',
];

// Language names are shown in their own language
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'it', label: 'Italiano' },
  { value: 'ru', label: 'Русский' },
  { value: 'hy', label: 'Հայերեն' },
];

const PAGE_SIZE = 24;

const TEMPLATES = ['system/mann/mged_cmd_template.adoc', 'articles/TEMPLATE.adoc'];
const isTemplate = (record: DocsRecord) => TEMPLATES.includes(record.source);

// Title matches rank first; an exact command name beats everything else
const score = (record: DocsRecord, terms: string[]) => {
  const title = fold(record.title);
  let total = terms.reduce((sum, term) => {
    if (title === term) return sum + 100;
    if (title.startsWith(term)) return sum + 40;
    if (title.includes(term)) return sum + 20;
    return sum + 1;
  }, 0);
  const commandTitle = title.replace(/\((?:[0-9]+|nged)\)\s*$/, '').trim();
  if (terms.length && commandTitle === terms.join(' ')) total += 100;
  if (isTemplate(record)) total -= 100;
  return total;
};

interface IProps {
  state: DocsIndexState;
  records: DocsRecord[];
  filters: DocsFilters;
  onChange: (_filters: DocsFilters) => void;
  queryRef: React.RefObject<HTMLInputElement | null>;
}

export const DocsSearch: React.FC<IProps> = ({
  state, records, filters, onChange, queryRef,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState(filters.query);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const firstNew = useRef<HTMLAnchorElement | null>(null);
  const focusFrom = useRef<number | null>(null);

  // Filters can also change from the topic links above
  useEffect(() => setQuery(filters.query), [filters.query]);
  useEffect(() => setLimit(PAGE_SIZE), [filters]);

  // Wait for a pause in typing before searching thousands of documents
  useEffect(() => {
    if (query === filters.query) return undefined;
    const timer = setTimeout(() => onChange({ ...filters, query }), 120);
    return () => clearTimeout(timer);
  }, [query, filters, onChange]);

  const matches = useMemo(() => {
    const terms = fold(filters.query.trim()).split(/\s+/).filter(Boolean);
    return records
      .filter((record) => (!filters.category || record.category === filters.category)
        && (!filters.language || record.language === filters.language)
        && terms.every((term) => record.search.includes(term)))
      .map((record) => ({ record, score: score(record, terms) }))
      .sort((a, b) => b.score - a.score || a.record.title.localeCompare(b.record.title));
  }, [records, filters]);

  const shown = matches.slice(0, limit);

  // After "Show more", move focus to the first newly added result
  useEffect(() => {
    if (focusFrom.current !== null) {
      firstNew.current?.focus();
      focusFrom.current = null;
    }
  }, [limit]);

  const showMore = () => {
    focusFrom.current = limit;
    setLimit(limit + PAGE_SIZE);
  };

  let status = t('DOCS_PAGE.SEARCH.LOADING');
  if (state === 'failed') status = t('DOCS_PAGE.SEARCH.FAILED');
  if (state === 'ready') {
    status = matches.length
      ? t('DOCS_PAGE.SEARCH.COUNT', { count: matches.length, showing: shown.length })
      : t('DOCS_PAGE.SEARCH.EMPTY');
  }

  return (
    <>
      <form
        className="docs-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          onChange({ ...filters, query });
        }}
      >
        <label htmlFor="docs-query">
          {t('DOCS_PAGE.SEARCH.QUERY')}
          <input
            id="docs-query"
            ref={queryRef}
            type="search"
            name="q"
            value={query}
            placeholder={t('DOCS_PAGE.SEARCH.PLACEHOLDER')}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label htmlFor="docs-category">
          {t('DOCS_PAGE.SEARCH.TOPIC')}
          <select
            id="docs-category"
            name="category"
            value={filters.category}
            onChange={(event) => onChange({ ...filters, query, category: event.target.value })}
          >
            <option value="">{t('DOCS_PAGE.SEARCH.ALL_TOPICS')}</option>
            {DOCS_CATEGORIES.map((category) => (
              <option key={category} value={category}>{t(`DOCS_PAGE.CATEGORIES.${category}`)}</option>
            ))}
          </select>
        </label>
        <label htmlFor="docs-language">
          {t('DOCS_PAGE.SEARCH.LANGUAGE')}
          <select
            id="docs-language"
            name="language"
            value={filters.language}
            onChange={(event) => onChange({ ...filters, query, language: event.target.value })}
          >
            <option value="">{t('DOCS_PAGE.SEARCH.ALL_LANGUAGES')}</option>
            {LANGUAGES.map(({ value, label }) => (
              <option key={value} value={value} lang={value}>{label}</option>
            ))}
          </select>
        </label>
      </form>

      <p className="docs-status" role="status" aria-live="polite">
        {status}
        {state === 'failed' && (
          <>
            {' '}
            <Link className="info-link" href={`${LINKS.DOCS_HTML}catalog.html`}>
              {t('DOCS_PAGE.SEARCH.CATALOG')} <span aria-hidden="true">&rarr;</span>
            </Link>
          </>
        )}
      </p>

      {state === 'ready' && (
        <ol className="docs-results">
          {shown.map(({ record }, index) => (
            <li key={record.path} className="docs-result">
              <a
                href={`${LINKS.DOCS_FILES}${record.path}`}
                ref={index === focusFrom.current ? firstNew : undefined}
              >
                {record.title}
              </a>
              <p>{record.description}</p>
              <small>
                {record.category_label} &middot; {record.language_label}
                {isTemplate(record) && <> &middot; {t('DOCS_PAGE.SEARCH.TEMPLATE')}</>}
              </small>
            </li>
          ))}
        </ol>
      )}

      {state === 'ready' && shown.length < matches.length && (
        <button className="brl-button brl-button--small docs-more" type="button" onClick={showMore}>
          {t('DOCS_PAGE.SEARCH.MORE')}
        </button>
      )}
    </>
  );
};
