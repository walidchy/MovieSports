import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Clapperboard, Flag, Goal, Basketball } from 'lucide-react';
import Logo from './Logo';
import { useFavorites } from '../../hooks/useFavorites';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';

const navigation = [
  ['/', 'Movies', Clapperboard],
  ['/football', 'Football', Goal],
  ['/basketball', 'Basketball', Basketball],
  ['/formula1', 'Formula 1', Flag],
  ['/favorites', 'Saved', Bookmark],
];

// The links sit beside the logo on a wide screen and along the bottom edge on a phone.
export default function Header() {
  const { favorites } = useFavorites();
  const { totalCount } = useSportsFavorites();
  const saved = favorites.length + totalCount;

  return (
    <header className="site-header">
      <div className="frame">
        <Link to="/" aria-label="MovieSports home" className="site-logo"><Logo /></Link>
        <nav className="site-nav" aria-label="Main navigation">
          {navigation.map(([path, label, Icon]) => (
            <NavLink end key={path} to={path}>
              <Icon aria-hidden="true" size={21} />
              <span>{label}</span>
              {path === '/favorites' && saved > 0 && <b aria-label={`${saved} saved`}>{saved}</b>}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
