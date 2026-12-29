import { NAVIGATION_DATA } from '@constants';
import { useOutside, useTheme } from '@hooks';
import { MoonIcon, NavHamburgerIcon, SunIcon } from '@icons';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { BrlLogo } from './common';

interface IProps { }

const MOBILE_NAV_ID = 'primary-navigation';

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

export const Navigation: React.FC<IProps> = () => {
  const { t } = useTranslation();
  const { pathname, asPath } = useRouter();
  const [isOpen, setIsOpen, navContainer] = useOutside(false);
  const [theme, toggleTheme] = useTheme();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [asPath, setIsOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !toggleRef.current?.getClientRects().length) return;
      const links = navListRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
      if (!links || links.length === 0) return;
      const firstLink = links[0];
      const active = document.activeElement;
      // On mobile, the fixed drawer follows the header button visually even though
      // it precedes .nav-actions in DOM order (preserving desktop Tab order).
      if (!event.shiftKey && active === toggleRef.current) {
        event.preventDefault();
        firstLink.focus();
      } else if (event.shiftKey && active === firstLink) {
        event.preventDefault();
        toggleRef.current.focus();
      } else if ((!event.shiftKey && active === links[links.length - 1])
        || (event.shiftKey && active === toggleRef.current)) {
        // Leave the disclosure in either direction without looping back into it.
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setIsOpen]);

  const currentPath = normalizePath(pathname);

  return (
    <nav ref={navContainer}>
      <Link className="nav-icon" href="/" onClick={() => setIsOpen(false)}>
        <BrlLogo size="md" />
        <h1>BRL-CAD</h1>
      </Link>
      <ul ref={navListRef} id={MOBILE_NAV_ID} className="nav-links" data-open={isOpen}>
        {NAVIGATION_DATA.map((item) => {
          const isCurrent = currentPath === normalizePath(item.value);
          return (
            <li key={item.value}>
              <Link
                href={item.value}
                onClick={() => setIsOpen(false)}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {item.title}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="nav-actions">
        <button
          type="button"
          className="nav-theme"
          onClick={toggleTheme}
          aria-label={t('NAVIGATION.TOGGLE_THEME')}
          aria-pressed={theme === 'dark'}
        >
          <MoonIcon className="nav-theme-moon" />
          <SunIcon className="nav-theme-sun" />
        </button>
        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={t('NAVIGATION.TOGGLE_MENU')}
          aria-expanded={isOpen}
          aria-controls={MOBILE_NAV_ID}
        >
          <NavHamburgerIcon />
        </button>
      </div>
    </nav>
  );
};
