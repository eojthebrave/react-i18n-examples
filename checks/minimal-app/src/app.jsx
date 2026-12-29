import { useTranslation } from 'react-i18next';
export function A({n,name}){ const {t}=useTranslation(); return <div><h1>{t('hello','Hello {{name}}',{name})}</h1><p>{t('items','{{count}} item',{count:n})}</p><p>{t('bye','See you soon')}</p></div>; }
