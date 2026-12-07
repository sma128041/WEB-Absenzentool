// kopfzeile.js – die Kopfzeile jeder Seite: Dropdown «Angemeldet als» und der Link «Absenz erfassen».
// Holt die Personen über api.js, merkt sich die Auswahl über sitzung.js.

import { ladeDaten } from './api.js';
import { fuelleDropdown } from './darstellung.js';
import { holeBenutzerId, setzeBenutzerId, merkeFokusAufPersonenwahl, sollFokusAufPersonenwahl } from './sitzung.js';
import { darfErfassen } from './prozess.js';
import { ROLLE_TEXT } from './konstanten.js';

/**
 * Blendet alle Links zur Seite «Absenz erfassen» aus, wenn die Rolle keine Absenzen erfassen darf.
 * @param {{rolle: string}|null} person - die angemeldete Person
 */
function blendeErfassenAus(person) {
  if (person === null || darfErfassen(person)) {
    return;
  }
  for (const link of document.querySelectorAll('a[href="/erfassen.html"]')) {
    (link.closest('li') ?? link).hidden = true;
  }
}

/**
 * Füllt das Dropdown «Angemeldet als» mit allen Personen und merkt sich die Auswahl.
 * Beim Wechseln wird die Seite neu geladen, damit alles mit der neuen Person startet.
 * Der Fokus steht danach wieder auf dem Dropdown.
 * @returns {Promise<{id: number, rolle: string, vollerName: string}|null>} die angemeldete Person oder null
 */
export async function initialisiereKopfzeile() {
  const auswahl = document.querySelector('#benutzer-select');
  if (auswahl === null) {
    return null;
  }

  let angemeldet = null;

  try {
    const personen = await ladeDaten('/api/benutzer');

    const eintraege = personen.map((person) => ({
      id: person.id,
      name: `${person.vollerName} (${ROLLE_TEXT[person.rolle]})`,
    }));
    fuelleDropdown(auswahl, eintraege, 'name');

    auswahl.value = String(holeBenutzerId());
    angemeldet = personen.find((person) => person.id === holeBenutzerId()) ?? null;
  } catch (fehler) {
    console.error('Personen konnten nicht geladen werden:', fehler);
  }

  blendeErfassenAus(angemeldet);

  // Nach einem Wechsel der Person steht der Fokus wieder auf dem Dropdown (wichtig für die Tastatur)
  if (sollFokusAufPersonenwahl()) {
    auswahl.focus();
  }

  auswahl.addEventListener('change', () => {
    setzeBenutzerId(Number(auswahl.value));
    merkeFokusAufPersonenwahl();
    window.location.reload();
  });

  return angemeldet;
}
