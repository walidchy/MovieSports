import { STORAGE_KEYS } from '../utils/constants';
import { getEnhancedMovieDetails } from './movieApi';

const pendingDetails = new Map();

function saveFavorites(favorites) {
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  window.dispatchEvent(new Event('movie-favorites-change'));
}

// Get favorites from localStorage
export const getFavorites = () => {
  try {
    const favorites = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    const parsed = favorites ? JSON.parse(favorites) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

// Add movie to favorites with enhanced details
export const addToFavorites = async (movie) => {
  try {
    const favorites = getFavorites();
    const { imdbID } = movie;
    if (favorites.some((favorite) => favorite.imdbID === imdbID)) return favorites;

    saveFavorites([...favorites, movie]);
    if (movie.imdbRating && movie.Runtime && movie.Genre) return getFavorites();

    const request = getEnhancedMovieDetails(imdbID);
    pendingDetails.set(imdbID, request);
    try {
      const details = await request;
      if (pendingDetails.get(imdbID) === request) {
        saveFavorites(getFavorites().map((favorite) => favorite.imdbID === imdbID ? details : favorite));
      }
    } finally {
      if (pendingDetails.get(imdbID) === request) pendingDetails.delete(imdbID);
    }
    return getFavorites();
  } catch (error) {
    console.error('Error adding to favorites:', error);
    return getFavorites();
  }
};

// Remove movie from favorites
export const removeFromFavorites = (imdbID) => {
  try {
    const favorites = getFavorites();
    pendingDetails.delete(imdbID);
    const updatedFavorites = favorites.filter(movie => movie.imdbID !== imdbID);
    saveFavorites(updatedFavorites);
    return updatedFavorites;
  } catch (error) {
    console.error('Error removing from favorites:', error);
    return getFavorites();
  }
};

// Check if movie is in favorites
export const isFavorite = (imdbID) => {
  try {
    const favorites = getFavorites();
    return favorites.some(movie => movie.imdbID === imdbID);
  } catch (error) {
    console.error('Error checking favorite status:', error);
    return false;
  }
};

// Clear all favorites
export const clearFavorites = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
    pendingDetails.clear();
    window.dispatchEvent(new Event('movie-favorites-change'));
    return [];
  } catch (error) {
    console.error('Error clearing favorites:', error);
    return getFavorites();
  }
};
