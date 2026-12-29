// NOT a working app. This is one source file for i18next-cli to read, so
// the three checks can be shown passing and failing (see ../demo.sh). It is
// never built or run, which is why it is so short and has no set-up file.
//
// It holds one string of each kind the checks treat differently: one with a
// placeholder, one with a count (a plural), and a plain one. demo.sh edits
// this file and the Spanish translation file to make each check fail in
// turn, then puts them back.
//
// For code written to be read, see the three apps under ../../examples.
import { useTranslation } from 'react-i18next';
export function A({n,name}){ const {t}=useTranslation(); return <div><h1>{t('hello','Hello {{name}}',{name})}</h1><p>{t('items','{{count}} item',{count:n})}</p><p>{t('bye','See you soon')}</p></div>; }
