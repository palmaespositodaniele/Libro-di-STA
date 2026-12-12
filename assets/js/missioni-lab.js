/* Missioni della nave-laboratorio del libro «La nave» di STA, una lista per modulo.
   laboratorio.html le controlla mentre lo studente lavora (ogni modulo dà la verifica in verifica: { id: funzione })
   e le salva nella memoria del libro (libroNave.v2, lezioni[n].lab). Non contano per la bandiera delle lezioni.
   Solo testi: nessun dato nuovo. Le lezioni 9 e 13 di STA sono le stesse 15 e 16 del libro di Logistica. */
window.LAB_LIBRO = { chiave: 'libroNave.v2', pref: 'libroNaveSTA.lab', immersioni: { dim: 9, bordo: 13 } };
window.MISSIONI_LAB = {
  immersioni: { lezione: 9, lista: [
    { id: 'poppa', testo: 'Carica a poppa finché TA supera TF: leggi il TRIM' },
    { id: 'dritta', testo: 'Con almeno 1000 t a bordo, rimetti la nave on even keel' },
    { id: 'estiva', testo: 'Zona estiva, in mare: carica fino alla marca S senza sommergerla' },
    { id: 'dolce', testo: 'In acqua dolce carica fino alla F, poi esci in mare: dove arriva l\'acqua?' },
    { id: 'rosso', testo: 'Mar Rosso: carica fino alla marca in vigore' },
    { id: 'leone', testo: 'Golfo del Leone, 1-15 gennaio: carica fino alla marca in vigore' },
  ] },
};