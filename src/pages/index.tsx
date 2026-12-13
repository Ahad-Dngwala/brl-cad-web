import type { NextPage } from 'next';
import Head from 'next/head';
import { useTranslation } from 'react-i18next';

import {
  Features, GetInvolved, Highlights, Information,
  Main, Showcase, SourceSection,
} from '../components';

const Home: NextPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <Head>
        <title>{t('TITLE')}</title>
      </Head>
      <Main />
      <Features />
      <Information />
      <Highlights />
      <Showcase />
      <SourceSection />
      <GetInvolved />
    </>
  );
};

export default Home;
