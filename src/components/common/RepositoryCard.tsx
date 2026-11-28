import { classNames } from '@constants';
import Link from 'next/link';
import React from 'react';

interface IProps {
  className?: string
  title: string;
  description: string;
  link: string;
  linkName: string;
}

export const RepositoryCard: React.FC<IProps> = ({
  className = '', title, description, link, linkName,
}) => (
  <div className={classNames('repository-card', className)}>
    <div className="repository-card-body">
      <h1>{title}</h1>
      <p>{description}</p>
      <Link href={link}>
        {linkName} <span aria-hidden="true">&rarr;</span>
      </Link>
    </div>
  </div>
);
