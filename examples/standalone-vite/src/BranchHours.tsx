import { useTranslation } from 'react-i18next';
import type { Branch } from './branches';

export default function BranchHours({ branch, day }: { branch: Branch; day: string }) {
  const { t } = useTranslation();
  const hours = branch.hours[day];

  return (
    <li id={`branch-${branch.id}`}>
      <span className="name">{branch.name}</span>{' '}
      <span className="hours">
        {hours
          ? t('openHours', 'Open from {{opens}} to {{closes}}', { opens: hours[0], closes: hours[1] })
          : t('closed', 'Closed')}
      </span>
    </li>
  );
}
