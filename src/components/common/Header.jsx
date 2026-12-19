import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo';

const navigation = [
  ['/', 'Movies'],
  ['/football', 'Football'],
  ['/basketball', 'Basketball'],
  ['/formula1', 'Formula 1'],
  ['/favorites', 'Movie Favorites'],
  ['/sports-favorites', 'Sports Favorites'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0d11]/95 backdrop-blur"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="w-[93%] max-w-[86rem] mx-auto flex flex-wrap items-center justify-between gap-x-4 py-3">
        <Link to="/" aria-label="MovieSports home" className="rounded-lg">
          <Logo />
        </Link>
        <button
          ref={toggle}
          type="button"
          className="min-h-[44px] rounded-lg border border-white/15 px-4 text-sm font-semibold lg:hidden"
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`${open ? 'grid' : 'hidden'} max-h-[65dvh] w-full gap-1 overflow-y-auto pt-3 sm:grid-cols-2 lg:flex lg:max-h-none lg:w-auto lg:items-center lg:overflow-visible lg:pt-0`}
        >
          {navigation.map(([path, label]) => (
            <NavLink
              end
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium ${isActive
                  ? 'bg-amber-300/10 text-amber-200 ring-1 ring-inset ring-amber-200/20'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
