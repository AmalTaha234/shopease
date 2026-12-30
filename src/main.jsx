// The starting point of the app: loads the styles and shows <App /> inside <div id="root"> in index.html.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// Shared styles load FIRST, so each component's own CSS (loaded via App) can build on them.
import './styles/theme.css';
import './styles/global.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter lets the app show different pages for different URLs */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
