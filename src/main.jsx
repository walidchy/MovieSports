import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/archivo/standard.css';
import './styles/base.css';
import './styles/movies.css';
import './styles/tickets.css';
import './styles/dialog.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
