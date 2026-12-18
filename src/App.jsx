import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Link, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Header from './components/common/Header';
import Movies from './pages/Movies';
import Football from './pages/Football';
import Basketball from './pages/Basketball';
import Favorites from './pages/Favorites';
import SportsFavorites from './pages/SportsFavorites';
import F1DashboardPage from './pages/F1Dashboard';

function DemoNotice() {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    fetch('/api/catalog?feed=mode').then(response => response.json()).then(mode => {
      const feeds = [!mode.movies && 'movies', !mode.sports && 'football and basketball'].filter(Boolean);
      if (feeds.length) setNotice('Fictional demo data for ' + feeds.join(', ') + '.');
    }).catch(() => setNotice('Catalog unavailable. Start the API or use npm run dev.'));
  }, []);
  return notice && <p className="bg-slate-900 px-4 py-2 text-center text-sm text-amber-200" role="status">{notice}</p>;
}

export default function App() {
  return (
    <Router>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col bg-black text-white">
          <Header />
          <DemoNotice />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Movies />} />
              <Route path="/football" element={<Football />} />
              <Route path="/basketball" element={<Basketball />} />
              <Route path="/formula1" element={<F1DashboardPage />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/sports-favorites" element={<SportsFavorites />} />
              <Route path="*" element={
                <section className="container mx-auto px-4 py-12">
                  <h1 className="text-2xl font-bold">Page not found</h1>
                  <Link to="/" className="mt-4 inline-block text-red-300 underline">Browse movies</Link>
                </section>
              } />
            </Routes>
          </main>
          <footer className="border-t border-white/10 bg-gray-950">
            <div className="container mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-gray-400">
              <Link to="/" className="font-semibold text-gray-100">MovieSports</Link>
              <span>Built by Walid Chyboub</span>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </Router>
  );
}
