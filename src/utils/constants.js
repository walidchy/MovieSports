// Movie Categories
export const MOVIE_CATEGORIES = [
  { id: 'trending', title: 'Trending Now', search: 'popular' },
  { id: 'top_rated', title: 'Top Rated', search: 'top' },
  { id: 'action', title: 'Action Movies', search: 'action' },
  { id: 'comedy', title: 'Comedy Movies', search: 'comedy' },
  { id: 'horror', title: 'Horror Movies', search: 'horror' }
];

// Sports Leagues
export const SPORTS_LEAGUES = {
  FOOTBALL: {
    PREMIER_LEAGUE: 39,
    LA_LIGA: 140,
    BUNDESLIGA: 78,
    SERIE_A: 135,
    LIGUE_1: 61
  },
  BASKETBALL: {
    NBA: 12
  }
};

// Local Storage Keys
export const STORAGE_KEYS = {
  FAVORITES: 'movie_favorites',
  SPORTS_FAVORITES: 'sports_favorites'
};
