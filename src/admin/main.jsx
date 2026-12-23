import { createRoot } from 'react-dom/client';
import i18n from '../i18n';
import '../app/fonts.css';
import '@material-symbols/font-400/outlined.css';
import '../index.css';
import '../app/ui.css';
import { LANG } from '../app/lang';
import AdminApp from './AdminApp';

i18n.changeLanguage(LANG);
createRoot(document.getElementById('root')).render(<AdminApp />);

if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch(() => {});
