import { useState, useEffect } from 'react';
import { 
  getSportsFavorites, 
  addToSportsFavorites, 
  removeFromSportsFavorites, 
  isSportsFavorite, 
  clearSportsFavorites,
  getAllSportsFavorites,
  generateSportsId,
} from '../services/sportsLocalStorage';

const favoritesChanged = 'sports-favorites-changed';

export const useSportsFavorites = (sport = null) => {
  const [favorites, setFavorites] = useState({
    football: [],
    basketball: [],
    formula1: []
  });
  const [loading, setLoading] = useState(false);

  // Load favorites on mount
  useEffect(() => {
    const sync = () => setFavorites(getSportsFavorites());
    sync();
    window.addEventListener(favoritesChanged, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(favoritesChanged, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addFavorite = async (item, sportType) => {
    setLoading(true);
    try {
      addToSportsFavorites(item, sportType);
      window.dispatchEvent(new Event(favoritesChanged));
    } catch (error) {
      console.error('Error adding sports favorite:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = (itemId, sportType) => {
    setLoading(true);
    try {
      removeFromSportsFavorites(itemId, sportType);
      window.dispatchEvent(new Event(favoritesChanged));
    } catch (error) {
      console.error('Error removing sports favorite:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (item, sportType) => {
    if (isSportsFavorite(item, sportType)) {
      const itemId = generateSportsId(item, sportType);
      removeFavorite(itemId, sportType);
    } else {
      addFavorite(item, sportType);
    }
  };

  const clearAllFavorites = (sportType = null) => {
    setLoading(true);
    try {
      clearSportsFavorites(sportType);
      window.dispatchEvent(new Event(favoritesChanged));
    } catch (error) {
      console.error('Error clearing sports favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkIsFavorite = (item, sportType) => {
    return isSportsFavorite(item, sportType);
  };

  // Get favorites for specific sport or all
  const getFavoritesBySport = (sportType) => {
    return favorites[sportType] || [];
  };

  const getAllFavorites = () => {
    return getAllSportsFavorites();
  };

  // Get total count of favorites
  const getTotalCount = () => {
    return favorites.football.length + favorites.basketball.length + favorites.formula1.length;
  };

  // If a specific sport is provided, return only that sport's data
  if (sport) {
    return {
      favorites: favorites[sport] || [],
      loading,
      addFavorite: (item) => addFavorite(item, sport),
      removeFavorite: (itemId) => removeFavorite(itemId, sport),
      toggleFavorite: (item) => toggleFavorite(item, sport),
      clearAllFavorites: () => clearAllFavorites(sport),
      checkIsFavorite: (item) => checkIsFavorite(item, sport),
      totalCount: (favorites[sport] || []).length
    };
  }

  // Return all sports data
  return {
    favorites,
    allFavorites: getAllFavorites(),
    loading,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    clearAllFavorites,
    checkIsFavorite,
    isFavorite: checkIsFavorite,
    addToFavorites: addFavorite,
    removeFromFavorites: removeFavorite,
    getFavoritesBySport,
    getAllFavorites,
    totalCount: getTotalCount()
  };
};
