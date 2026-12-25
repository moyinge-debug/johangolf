import type { LearningTopic, PlanActivity, TestDefinition, Tournament } from '../types'
import { newId } from '../lib/id'

const item = (
  day: number,
  category: PlanActivity['category'],
  title: string,
  details?: string,
  time?: string,
  location?: string,
): PlanActivity => ({
  id: newId(),
  day,
  category,
  title,
  details,
  time,
  location,
})

export const winterActivities: PlanActivity[] = [
  item(0, 'organized', 'Golf', undefined, '17:30–20:30'),
  item(0, 'practice', 'Finn på ting på Bjaavann', undefined, '19:00–20:30', 'Bjaavann'),
  item(0, 'strength', 'Kraftfølelse, release og medisinball', '10 min kraftfølelse · 10 min release · medisinballøvelser'),
  item(1, 'morning', 'Medisinball'),
  item(1, 'practice', 'Sim / teknikk / speed / lek', 'mer.Golf eller Bjaavann Sim · maks 3 timer · teknikk, speed og 20 min lek', '13:00–16:00'),
  item(1, 'strength', 'Styrketrening med medisinball'),
  item(2, 'organized', 'Fotball', undefined, '17:30–19:00', 'Fotballbane'),
  item(2, 'practice', 'Ballbane, putting, chipping og garasjeteknikk', '30 min putting · 30–60 min chipping · 30 min teknikk i garasje · 20 min lek · Future Camp-øvelser'),
  item(2, 'strength', 'Kraft, release, spenst og kroppsstyrke', '10 min kraftfølelse · 10 min release · 15 min spenst · 15 min kroppsstyrke · 15 min medisinball'),
  item(3, 'organized', 'Fotball', undefined, '17:30–19:00', 'Fotballbane'),
  item(3, 'morning', 'Spenst'),
  item(3, 'practice', 'Sim, putting, garasjeteknikk og lek', 'mer.Golf eller Bjaavann Sim · 10 min putting · 30 min teknikk i garasje · 20 min lek'),
  item(3, 'strength', 'Kraft, release og kjerne', '10 min kraftfølelse · 10 min release · 15 min kjerne'),
  item(4, 'organized', 'Fotball', undefined, '16:00–17:30', 'Fotballbane'),
  item(4, 'practice', 'Sim, putting og garasjeteknikk', 'mer.Golf eller Bjaavann Sim · 10 min putting · 30 min teknikk i garasje'),
  item(4, 'strength', 'Kraftfølelse og release', '10 min kraftfølelse · 10 min release'),
  item(5, 'practice', 'Egentrening og speed', 'Hjemme (KGK hall) 1–3 timer, mer.Golf, Bjaavann eller annet etter hva som passer · speed · 20 min lek'),
  item(5, 'strength', 'Spenst, kroppsstyrke og medisinball', '15 min spenst · 15 min kroppsstyrke · 15 min medisinball'),
  item(6, 'practice', 'Sim og lek', 'mer.Golf eller Bjaavann Sim · 20 min lek'),
]

const field = (id: string, label: string, unit: string, direction: TestDefinition['fields'][number]['direction'] = 'lower') => ({
  id,
  label,
  unit,
  direction,
})

export const testDefinitions: TestDefinition[] = [
  { id: 'putt-eight-in-a-row', category: 'Putting', name: "8 × 1-meter på rad rundt hullet", fields: [field('attempts', 'Antall forsøk', 'forsøk')] },
  { id: 'putt-18-from-3m', category: 'Putting', name: '18 hull fra 3 meter', fields: [field('strokes', 'Antall slag', 'slag')] },
  { id: 'putt-9-from-5m', category: 'Putting', name: '9 hull fra 5 meter', fields: [field('strokes', 'Antall slag', 'slag')] },
  { id: 'putting-speed', category: 'Putting', name: 'Speed test putting', fields: [field('8m', '8 meter', 'm'), field('10m', '10 meter', 'm'), field('12m', '12 meter', 'm'), field('14m', '14 meter', 'm'), field('total', 'Total avstand', 'm')] },
  { id: 'coin-drill', category: 'Putting', name: 'Coin Drill', fields: [field('4m', '4 meter', 'min'), field('6m', '6 meter', 'min')] },
  { id: 'chip-putt', category: 'Chip & Putt', name: 'Chip & Putt (slag fra par)', fields: [field('easy', '6 lette', 'slag fra par'), field('medium', '6 medium', 'slag fra par'), field('hard', '6 vanskelige', 'slag fra par')] },
  { id: 'wedges-10-balls', category: 'Wedge / Range', name: 'Wedger · 10 baller', fields: [field('50m', '50 meter · snitt fra hull', 'm'), field('60m', '60 meter · snitt fra hull', 'm'), field('70m', '70 meter · snitt fra hull', 'm')] },
  { id: 'wedge-carry', category: 'Wedge / Range', name: 'Wedge carry', fields: [field('50m', '50 m carry · snitt fra hull', 'm'), field('70m', '70 m carry · snitt fra hull', 'm'), field('90m', '90 m carry · snitt fra hull', 'm')] },
  { id: 'range-50m', category: 'Wedge / Range', name: '50 meter · carry-skilt', fields: [field('attempts', 'Antall forsøk', 'forsøk')] },
  { id: 'range-100m', category: 'Wedge / Range', name: '100 meter · 20 baller', fields: [field('average', 'Gjennomsnitt avstand', 'm', 'higher')] },
  { id: 'range-driver', category: 'Wedge / Range', name: 'Driver · 30 baller', fields: [field('average', 'Gjennomsnitt avstand', 'm', 'higher')] },
  { id: 'driver', category: 'Wedge / Range', name: 'Driver', fields: [
    field('max-club-speed', 'Max Club Speed', 'mph', 'higher'),
    field('max-ball-speed', 'Max Ball Speed', 'mph', 'higher'),
    field('max-carry', 'Max Carry', 'm', 'higher'),
    field('max-total', 'Max Total', 'm', 'higher'),
  ] },
  { id: 'physical-jump', category: 'Fysisk', name: 'Spenst · stående lengdehopp', fields: [field('distance', 'Lengde', 'cm', 'higher')] },
  { id: 'physical-medball', category: 'Fysisk', name: 'Medisinballkast', fields: [field('distance', 'Kastelengde', 'm', 'higher')] },
]

export const learningDefaults: LearningTopic[] = [
  { id: 'golf-rules', category: 'Golfteori', title: 'Regler på banen', description: 'Bli trygg på de vanligste reglene og hvordan du finner riktig fremgangsmåte.', completed: false },
  { id: 'course-management', category: 'Spilleforståelse', title: 'Course management', description: 'Velg mål og kølle ut fra risiko, vind og hvor du ønsker neste slag.', completed: false },
  { id: 'equipment', category: 'Utstyr', title: 'Kølletilpasning og utstyr', description: 'Noter hva som fungerer for køller, grep, ball og oppvarming.', completed: false },
  { id: 'mental-routine', category: 'Mentalt', title: 'Rutine før slaget', description: 'Lag en enkel rutine for fokus, valg av slag og ro etter slaget.', completed: false },
  { id: 'future-camp', category: 'Øvelsesbank', title: 'Future Camp-øvelser', description: 'Samle øvelser og skriv ned hva du vil trene på neste gang.', completed: false },
  { id: 'power-feel', category: 'Øvelsesbank', title: 'Kraftfølelse', description: '10 minutter med øvelser for å kjenne kraft og bevegelse.', completed: false },
  { id: 'release', category: 'Øvelsesbank', title: 'Release', description: '10 minutter med release-øvelser med kontrollert tempo.', completed: false },
  { id: 'play', category: 'Øvelsesbank', title: '20 min lek', description: 'Lek med mål, køller og slag. Hold det gøy og utforskende.', completed: false },
]

export const srixonTour2027: Tournament[] = [
  { id: 'srixon-2027-grand-opening', name: 'Srixon Grand Opening', date: '2027-04-24', format: 'Srixon Tour', status: 'Planlagt', notes: '24.–26. april 2027' },
  { id: 'srixon-2027-tour-1', name: 'Srixon Tour 1', date: '2027-05-08', format: 'Srixon Tour', status: 'Planlagt', notes: '8.–9. mai 2027' },
  { id: 'srixon-2027-tour-2-match', name: 'Srixon Tour 2 Match', date: '2027-05-28', format: 'Srixon Tour', status: 'Planlagt', notes: '28.–30. mai 2027' },
  { id: 'srixon-2027-nm-junior', name: 'Norgesmesterskapet Junior - Bjaavann Golfklubb (Srixon Tour 3)', date: '2027-06-22', location: 'Bjaavann Golfklubb-Kristiansand', format: 'Srixon Tour', status: 'Planlagt', notes: '22.–24. juni 2027' },
  { id: 'srixon-2027-tour-4', name: 'Srixon Tour 4', date: '2027-08-11', format: 'Srixon Tour', status: 'Planlagt', notes: '11.–12. august 2027' },
  { id: 'srixon-2027-tour-5', name: 'Srixon Tour 5', date: '2027-09-04', format: 'Srixon Tour', status: 'Planlagt', notes: '4.–5. september 2027' },
  { id: 'srixon-2027-tour-6', name: 'Srixon Tour 6', date: '2027-09-25', format: 'Srixon Tour', status: 'Planlagt', notes: '25.–26. september 2027' },
  { id: 'srixon-2027-grand-finale', name: 'Srixon Grand Finale', date: '2027-10-09', format: 'Srixon Tour', status: 'Planlagt', notes: '9.–11. oktober 2027' },
]

export const xTour2027: Tournament[] = [
  { id: 'x-tour-2027-1', name: 'X Tour 1', date: '2027-05-22', format: 'X Tour', status: 'Planlagt', notes: '22.–23. mai 2027 · 3 regioner - 36 hull over 1 eller 2 dager' },
  { id: 'x-tour-2027-2', name: 'X Tour 2', date: '2027-06-12', format: 'X Tour', status: 'Planlagt', notes: '12.–13. juni 2027 · 3 regioner - 36 hull over 1 eller 2 dager' },
  { id: 'x-tour-2027-3', name: 'X Tour 3', date: '2027-08-07', format: 'X Tour', status: 'Planlagt', notes: '7.–8. august 2027 · 3 regioner - 36 hull over 1 eller 2 dager' },
  { id: 'x-tour-2027-4', name: 'X Tour 4', date: '2027-08-28', format: 'X Tour', status: 'Planlagt', notes: '28.–29. august 2027 · 3 regioner - 36 hull over 1 eller 2 dager' },
  { id: 'x-tour-2027-5', name: 'X Tour 5', date: '2027-09-18', format: 'X Tour', status: 'Planlagt', notes: '18.–19. september 2027 · 3 regioner - 36 hull over 1 eller 2 dager' },
]

export const olyoJuniorTourSør2027: Tournament[] = [
  { id: 'olyo-2027-05-01', name: 'Olyo Juniortour Sør - Tønsberg GK', date: '2027-05-01', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-05-08', name: 'Olyo Juniortour Sør - Arendal & Omegn GK', date: '2027-05-08', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-05-09', name: 'Olyo Juniortour Sør - Kvalifisering 1 - Bjaavann GK', date: '2027-05-09', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-05-30', name: 'Olyo Juniortour Sør - Kvalifisering 2 - Borre GK', date: '2027-05-30', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-05', name: 'Olyo Juniortour Sør - Grimstad GK', date: '2027-06-05', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-06', name: 'Olyo Juniortour Sør - Kristiansand GK', date: '2027-06-06', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-19', name: 'Olyo Juniortour Sør - Vestfold GK', date: '2027-06-19', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-20', name: 'Olyo Juniortour Sør - Nørsjø GK', date: '2027-06-20', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-26', name: 'Olyo Juniortour Sør - Kvalifisering 3 - Grenland & Omegn GK', date: '2027-06-26', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-06-27', name: 'Olyo Juniortour Sør - Bamble GK', date: '2027-06-27', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-07-25', name: 'Olyo Juniortour Sør - Hof GK', date: '2027-07-25', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-08-15', name: 'Olyo Juniortour Sør - Kvalifisering 4 - Nøtterøy GK', date: '2027-08-15', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-09-05', name: 'Olyo Juniortour Sør - Kvalifisering 5 - Larvik GK', date: '2027-09-05', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-09-11', name: 'Olyo Juniortour Sør - Tjøme GK', date: '2027-09-11', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-09-12', name: 'Olyo Juniortour Sør - Bamble GK', date: '2027-09-12', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
  { id: 'olyo-2027-10-02', name: 'Olyo Juniortour Sør - Sandefjord GK', date: '2027-10-02', format: 'Olyo JuniorTour Sør', status: 'Planlagt' },
]

export const categoryLabels: Record<PlanActivity['category'], string> = {
  organized: 'Organisert trening',
  morning: 'Morgen',
  practice: 'Bane / Sim / Hall / egentrening',
  strength: 'Styrke / fysisk',
}
