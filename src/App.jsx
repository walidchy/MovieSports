import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import Header from './components/common/Header';
import { Placeholders } from './components/common/Notice';
import Movies from './pages/Movies';
import Football from './pages/Football';
import Basketball from './pages/Basketball';

// The circuits, flags and helmets only travel to the pages that draw them.
const Formula1 = lazy(() => import('./pages/Formula1'));
const Saved = lazy(() => import('./pages/Saved'));

const titles = { '/': 'Films', '/football': 'Football', '/basketball': 'NBA basketball', '/formula1': 'Formula 1', '/favorites': 'Saved' };

function Sources() {
  const [sources, setSources] = useState(null);
  useEffect(() => {
    fetch('/api/catalog?feed=mode').then((response) => response.ok && response.json())
      .then(setSources).catch(() => setSources(null));
  }, []);
  return sources && <span>Films from {sources.movies}. Matches from {sources.sports}. Races from Jolpica.</span>;
}

function NotFound() {
  return (
    <div className="lost">
      <div className="frame">
        <p className="lost-code" aria-hidden="true">4<span />4</p>
        <h1 className="page-title">No ticket for this page</h1>
        <p>The address may be mistyped, or the page has moved.</p>
        <div className="button-row">
          <Link className="button button-primary" to="/">Browse movies</Link>
          <Link className="button" to="/football">Today’s football</Link>
        </div>
      </div>
    </div>
  );
}

function Pages() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = `${titles[pathname] ?? 'Page not found'} | MovieSports`;
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <ErrorBoundary page={pathname}>
      <Suspense fallback={<div className="frame page-block"><Placeholders label="Opening the page" shape="ticket" /></div>}>
        <Routes>
          <Route path="/" element={<Movies />} />
          <Route path="/football" element={<Football />} />
          <Route path="/basketball" element={<Basketball />} />
          <Route path="/formula1" element={<Formula1 />} />
          <Route path="/favorites" element={<Saved />} />
          <Route path="/sports-favorites" element={<Navigate to="/favorites#games" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <Router>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header />
      <main id="content" tabIndex={-1}><Pages /></main>
      <footer className="site-footer">
        <div className="frame">
          <Sources />
          <a href="https://walidchyboub.com">Built by Walid Chyboub</a>
        </div>
      </footer>
    </Router>
  );
}
