import { createRoot } from 'react-dom/client';
import '../app/fonts.css';
import '../app/ui.css';
import TabletApp from './TabletApp';

createRoot(document.getElementById('root')).render(<TabletApp />);

if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
