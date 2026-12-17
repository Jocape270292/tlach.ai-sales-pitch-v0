import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && window.location.pathname === '/') {
  window.location.replace('/tlach-demo-inmobiliarias-adelanto.html');
}

createRoot(document.getElementById('root')!).render(<App />);
