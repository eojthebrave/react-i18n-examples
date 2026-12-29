// One row of the list: a branch and its hours on the chosen day.
//
// This file shows a string with values put into it, called placeholders.
// It also shows the other way to get a translator: the useTranslation()
// hook, for function components. Both ways use the same i18next object from
// src/i18n.js, so they can be mixed freely in one app.
import React from 'react';
import { useTranslation } from 'react-i18next';

// A function component: the useTranslation() hook.
export default function BranchHours({ branch, day }) {
  const { t } = useTranslation();
  const hours = branch.hours[day];

  return (
    <li id={`branch-${branch.id}`}>
      {/* The branch's name is data. It is not wrapped in t() and is shown
          as written in every language. */}
      <span className="name">{branch.name}</span>{' '}
      <span className="hours">
        {/* Placeholders: {{opens}} and {{closes}} are filled in from the
            third argument. The sentence stays whole, so a translator can
            move the two times to where their language wants them. Building
            it from pieces joined with + would fix the English word order
            for every language.

            The translator must keep each placeholder exactly as written.
            The "lint" check fails if one is renamed or dropped.

            Name placeholders for what they hold. A translator sees only
            the string, not this code. */}
        {hours
          ? t('openHours', 'Open from {{opens}} to {{closes}}', { opens: hours[0], closes: hours[1] })
          : t('closed', 'Closed')}
      </span>
    </li>
  );
}
