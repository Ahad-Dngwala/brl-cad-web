import '../styles/index.scss';
import '../i18n';
import 'modern-css-reset/dist/reset.min.css';

import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useTranslation } from 'react-i18next';

import { Layout } from '../components';

function MyApp({ Component, pageProps }: AppProps) {
  const { t } = useTranslation();
  return (
    <Layout>
      {/* The site-wide default; a page replaces it with a description of the same key */}
      <Head>
        <meta name="description" key="description" content={t('INFORMATION.DESCRIPTION')} />
      </Head>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;
