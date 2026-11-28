import { classNames } from '@constants';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface IProps {
  className?: string
  title: string;
  description: string;
  link: string;
}

export const RepositoryCard: React.FC<IProps> = ({
  className = '', title, description, link,
}) => {
  const { t } = useTranslation();

  return (
    <div className={classNames('repository-card', className)}>
      <div className="repository-card-body">
        <h1>{title}</h1>
        <p>{description}</p>
        <Link target="_blank" href={link}>{t('PROJECT.VIEW_ALL')}</Link>
      </div>
    </div>
  );
};
