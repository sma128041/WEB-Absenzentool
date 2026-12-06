import { ladeDaten } from './api.js';
import { holeBenutzerId, setzeBenutzerId } from './sitzung.js';
import { ROLLE, ROLLE_TEXT } from './konstanten.js';

/**
 * Blendet alle Links zur Seite «Absenz erfassen» aus, wenn die Rolle keine Absenzen erfassen darf.
 * @param {{rolle: string}|null} person - die angemeldete Person
 */
function blendeErfassenAus(person) {
  if (person?.rolle !== ROLLE.SCHULLEITUNG) {
    return;
  }
  for (const link of document.querySelectorAll('a[href="/erfassen.html"]')) {
    (link.closest('li') ?? link).hidden = true;
  }
}

/**
 * Füllt das Dropdown «Angemeldet als» mit allen Personen und merkt sich die Auswahl.
 * Beim Wechseln wird die Seite neu geladen, damit alles mit der neuen Person startet.
 * @returns {Promise<{id: number, rolle: string}|null>} die angemeldete Person oder null
 */
export async function initialisiereKopfzeile() {
  const auswahl = document.querySelector('#benutzer-select');
  if (auswahl === null) {
    return null;
  }

  let angemeldet = null;
  

  try {
    const personen = await ladeDaten('/api/benutzer');

    for (const person of personen) {
      const option = document.createElement('option');
      option.value = String(person.id);
      option.textContent = `${person.fullname} (${ROLLE_TEXT[person.rolle]})`;
      auswahl.append(option);
    }

    auswahl.value = String(holeBenutzerId());
    angemeldet = personen.find((person) => person.id === holeBenutzerId()) ?? null;
  } catch (fehler) {
    console.error('Personen konnten nicht geladen werden:', fehler);
  }
  
  blendeErfassenAus(angemeldet);

  auswahl.addEventListener('change', () => {
    setzeBenutzerId(Number(auswahl.value));
    window.location.reload();
  });

  return angemeldet;
}