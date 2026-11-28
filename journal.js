'use strict';

const journalDays = [
  {
    day: 1,
    title: 'La herencia de Quentin',
    paragraphs: [
      'Llegué a aquestas tierras siguiendo el rumor de un tesoro.',
      'Hallé compañeros de fortuna incierta, armaduras homicidas, abejas descomunales y un noble de mármol cuya vanidad excedía a su inteligencia.',
      'Dos veces vi la muerte de cerca, mas aún no quiso llevarme consigo.',
      'Y ahora, por obra de un tal Quentin, soy heredero de algo que desconozco.',
      'Sea, pues. Mañana, a la calle Mayor.',
      'Que la fortuna siga sonriendo… y que alguien más pague la hidromiel.'
    ],
    details: [
      'La taberna y la entrada oculta de la casa de Quentin.',
      'El castillo invertido, las armaduras encantadas y la ballesta que recogió Hernán.',
      'El Barón, las abejas parlantes, la roca ilusoria y el slime del cofre.'
    ],
    lead: 'Recoger la herencia de Quentin en la calle Mayor.',
    image: 'diario-dia-1.png'
  },
  { day: 2 },
  { day: 3 }
];

let journalPage = 0;

function journalEntry(escapeText) {
  const entry = journalDays[journalPage];
  return `<section class="journal-book" aria-labelledby="journal-heading">
    <div class="journal-heading"><h2 id="journal-heading">Diario de aventuras</h2>
      <div class="journal-controls" role="group" aria-label="Cambiar día">
        <button type="button" data-journal-step="-1" aria-label="Día anterior" ${journalPage === 0 ? 'disabled' : ''}>←</button>
        <strong aria-live="polite">Día ${entry.day} de ${journalDays.length}</strong>
        <button type="button" data-journal-step="1" aria-label="Día siguiente" ${journalPage === journalDays.length - 1 ? 'disabled' : ''}>→</button>
      </div>
    </div>
    <div class="journal-leaves">
      <article class="journal-leaf"><h3 tabindex="-1">${escapeText(entry.title || 'Día ' + entry.day)}</h3>
        ${entry.paragraphs ? `<div class="journal-prose">${entry.paragraphs.map(paragraph => `<p>${escapeText(paragraph)}</p>`).join('')}</div>` :
          '<p class="journal-pending">Pendiente de información</p>'}
      </article>
      ${entry.details ? `<article class="journal-leaf journal-record"><h3>Apuntes de la jornada</h3>
        <ul>${entry.details.map(detail => `<li>${escapeText(detail)}</li>`).join('')}</ul>
        <div class="journal-lead"><strong>Pista pendiente</strong><p>${escapeText(entry.lead)}</p></div>
        <a class="journal-art" href="${escapeText(entry.image)}" target="_blank" rel="noopener">
          <img src="${escapeText(entry.image)}" alt="Cuaderno abierto con el relato y los bocetos de la primera sesión" width="1312" height="1199" loading="lazy">
          <span>Ver lámina ilustrada</span>
        </a>
      </article>` : ''}
    </div>
  </section>`;
}
