import { classNames } from '@constants';
import React from 'react';

import { ParticlesBackground } from './ParticlesBackground';

interface IProps {
  className?: string
  title: string;
}

export const PageHeader: React.FC<IProps> = ({
  className = '', title,
}) => (
  <main className={classNames('page-header', className)}>
    <div />
    <ParticlesBackground />
    <h1>{title}</h1>
  </main>
);
