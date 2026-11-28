import { LINKS } from '@constants';
import { useEffect, useState } from 'react';

// One entry of search-index.json, which the documentation build generates
export interface DocsRecord {
  title: string;
  path: string;
  source: string;
  category: string;
  category_label: string;
  language: string;
  language_label: string;
  description: string;
  text: string;
  search: string;
}

export type DocsIndexState = 'loading' | 'ready' | 'failed';

// Accent-free lower case, so "Español" matches "espanol"
export const fold = (value: string) => value
  .normalize('NFKD')
  .replace(/[̀-ͯ]/g, '')
  .toLocaleLowerCase();

// The index lives with the generated documentation on Apache
export const useDocsIndex = () => {
  const [state, setState] = useState<DocsIndexState>('loading');
  const [records, setRecords] = useState<DocsRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`${LINKS.DOCS_FILES}search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then((index: { documents: Omit<DocsRecord, 'search'>[] }) => {
        if (!active) return;
        setRecords(index.documents.map((record) => ({
          ...record,
          search: fold(`${record.title} ${record.source} ${record.text}`),
        })));
        setState('ready');
      })
      .catch(() => {
        if (active) setState('failed');
      });
    return () => {
      active = false;
    };
  }, []);

  return { state, records };
};
