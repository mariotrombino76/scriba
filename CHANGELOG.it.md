[English](CHANGELOG.md) · **Italiano**

# Changelog

Tutte le modifiche rilevanti di Scriba sono riportate in questo file.

Il formato segue [Keep a Changelog](https://keepachangelog.com/it-IT/1.1.0/) e il progetto
adotta il [Versionamento Semantico](https://semver.org/lang/it/). Finché i pacchetti restano
alla versione `0.x`, l'API pubblica può cambiare anche tra versioni minori: ogni modifica
incompatibile è comunque segnalata qui nella sezione **Modificato**, con l'indicazione
**incompatibile**.

## Non rilasciato

## 0.1.2 — 2026-12-02

### Sicurezza

- **collab:** il contenuto letto da Yjs (`docFromY`, `nodeFromY`) ha dei limiti come il parser
  HTML: profondità di annidamento 256 e 200 000 nodi di default (opzione `limits`,
  `YLimitError`). Prima un aggiornamento remoto annidato abbastanza poteva esaurire lo stack, e la
  parte che falliva veniva scartata in silenzio. `yBinding({ limits })` non mostra un documento
  condiviso oltre i limiti.
- **collab-server:** `applyGuardedUpdate` e `applyAnnotationUpdate` annullano un aggiornamento
  oltre i limiti e lanciano `YLimitError` (il server chiude la connessione). Prima chi aveva
  blocchi protetti o poteva solo commentare riusciva a salvare contenuto troppo annidato per
  essere controllato: spariva da entrambi i documenti confrontati, e l'aggiornamento restava.

### Corretto

- **ui:** chiudere il selettore file di un pulsante di caricamento senza scegliere un file (per
  media, immagini, importazione) non chiude più tutto il dialog: l'evento `cancel` di un input file
  risale, e il dialog lo scambiava per il proprio Esc. Visto con Firefox 159 (Playwright 1.65).

### Modificato

- **Dipendenze:** `ws` 8.23.0 e `lib0` 0.2.120 (`collab-server`, `plugin-collab`), `katex`
  0.19.1 (`plugin-math`, `sanitize-server`), `docx` 9.15.4 (`plugin-file`).
- **Documentazione:** ora in inglese e in italiano. L'inglese è la lingua principale (`README.md`,
  `docs/`, i README di ogni pacchetto, `SECURITY.md`, `CHANGELOG.md`); l'italiano sta accanto
  (`*.it.md`, `docs/it/`). Ogni file ha in cima il link all'altra lingua.

## 0.1.1 — 2026-11-16

### Corretto

- **view:** una selezione fatta subito prima di lasciare l'editor (per esempio Maiusc+Home e poi
  subito il menu o la barra degli strumenti da tastiera) non va più persa: il comando agiva sul
  vecchio cursore, e il grassetto restava "in attesa" invece di applicarsi al testo selezionato.
  L'editor ora legge la selezione anche quando perde il focus.
- **text-style:** Backspace all'inizio di un blocco rientrato toglie un livello di rientro, come in
  Word, Google Docs e TinyMCE. Prima, su un titolo all'inizio del documento, toglieva in un colpo
  solo rientro e titolo (diventava un paragrafo). Nuovo comando `outdentAtStart`, già incluso in
  `textStyleKeymap`.
- **core:** quando Backspace trasforma il primo blocco del documento in paragrafo, il paragrafo
  conserva gli attributi che ha in comune con il blocco di prima (allineamento, rientro,
  direzione).

### Modificato

- **Dipendenze:** `parse5` 8.1.0 (`sanitize-server`), `ws` 8.22.1 (`collab-server`), `docx` 9.15.3
  (`plugin-file`).
- **Documentazione:** gli esempi CDN hanno `integrity` (SRI) e `crossorigin`, e spiegano che
  `/js/editor.js` è un file del sito che usa Scriba.
- **Pubblicazione:** i pacchetti sono pubblicati con il _Trusted Publisher_ di npm (OIDC, nessun
  token salvato) e con provenance.

## 0.1.0 — 2026-11-10

Prima versione pubblica. Tutti i pacchetti `@scriba-editor/*` escono con lo stesso numero di
versione.

### Aggiunto

#### Fondamenta (Fase 1)

- `@scriba-editor/core`
  - Schema con espressioni di contenuto, nodi e mark immutabili, posizioni intere, `Slice` e
    algoritmo di replace validato dallo schema.
  - Step invertibili: `ReplaceStep`, `ReplaceAroundStep`, `AddMarkStep`, `RemoveMarkStep`,
    `SetAttrsStep`, cambio di tipo del nodo. Mapping delle posizioni e `Transform`.
  - `EditorState`, `Transaction`, selezioni (testo, nodo), plugin, comandi
    `(state, dispatch?, view?) => boolean`, keymap senza DOM con priorità.
  - Cronologia (undo/redo) con raggruppamento temporale.
  - Parser HTML su interfaccia `DOMLike` e serializzatore con escape di testo e attributi.
  - Stili tipizzati: whitelist di proprietà con validatori rigidi, helper `withStyle`.
  - `insertContent`: adatta il contenuto incollato al punto di inserimento.
  - Opzione `serialize: false` per i mark: visibili nell'editor, esclusi dall'HTML.
- `@scriba-editor/view`
  - `contentEditable` controllato via `beforeinput`, riconciliazione per nodo, selezione
    sincronizzata in entrambe le direzioni, composizione IME.
  - Appunti sanificati; incolla come testo semplice con Ctrl/Cmd+Maiusc+V.
  - Decorazioni inline (solo visive: non salvate, non annullabili, non condivise).
  - Viste dei nodi dei plugin; `posAtCoords`, `coordsAtPos`, `subscribe()`.
  - Hook: `transformPastedDOM`, `handleDrop`, `handlePasteFiles`, `handlePasteContent`,
    `handleDoubleClickNode`, `handleTextInput`.
- `@scriba-editor/sanitize-server`: stesso schema del core lato server (Node, `parse5`).
- `@scriba-editor/ui`
  - `<scriba-toolbar>` Web Component senza Shadow DOM, pattern WAI-ARIA toolbar.
  - Gruppi con nome, menu che mostrano il valore attuale, sottomenu e "Altre opzioni" quando
    lo spazio non basta, voci `menuitemcheckbox`, icone SVG.
  - Dialog generico con focus trap e ritorno del focus.
  - API `toolbarGroup`, `historyItems`, `markItems`, `blockStyleMenu`.
- `@scriba-editor/vue`: `<ScribaEditor v-model>` (HTML o JSON) e composable `useScriba()`.
- `@scriba-editor/i18n`: messaggi tipizzati in italiano e inglese, con fallback e override.
- `@scriba-editor/themes`: `scriba.css` con variabili CSS, temi chiaro e scuro, contrasti WCAG
  verificati da test.

#### Parità TinyMCE (Fase 2)

- `@scriba-editor/plugin-list`: elenchi puntati e numerati annidati, Tab/Maiusc+Tab, Ctrl+Maiusc+8/7.
- `@scriba-editor/plugin-blockquote`: citazioni.
- `@scriba-editor/plugin-link`: mark link con whitelist URL, dialog accessibile, Ctrl+K.
- `@scriba-editor/plugin-text-style`: allineamento, rientro, colore del testo, evidenziazione,
  carattere e dimensione.
- `@scriba-editor/plugin-code-block`: blocchi di codice con evidenziazione sintassi (`lowlight`
  trasformato in decorazioni) e scelta del linguaggio.
- `@scriba-editor/plugin-paste-clean`: incolla pulito da Word, Google Docs e pagine web.
- `@scriba-editor/plugin-image`: immagini con file picker, trascinamento, incolla, ridimensionamento,
  testo alternativo e allineamento. L'upload è una callback dell'integratore.
- `@scriba-editor/plugin-table`: tabelle con selezione di celle, unione e divisione, righe e colonne
  di intestazione, ridimensionamento colonne, didascalia, proprietà di tabella e celle,
  griglia di inserimento, copia e incolla di celle.
- `@scriba-editor/plugin-word-count`: conteggio parole e caratteri con `Intl.Segmenter`.
- `@scriba-editor/plugin-fullscreen`: schermo intero (Ctrl+Maiusc+F).
- `@scriba-editor/plugin-source`: vista e modifica del sorgente HTML.
- `@scriba-editor/plugin-find-replace`: trova e sostituisci, anche con regex.
- `@scriba-editor/plugin-charmap`: caratteri speciali ed emoji con ricerca in italiano e inglese.

#### Oltre TinyMCE (Fase 3)

- `@scriba-editor/plugin-markdown`: scorciatoie Markdown durante la digitazione, `serializeMarkdown`
  (CommonMark + tabelle GFM), `parseMarkdown` e `markdownToHTML`.
- `@scriba-editor/plugin-slash`: comandi slash con elenco filtrabile e combobox accessibile.
- `@scriba-editor/plugin-bubble`: toolbar compatta sopra il testo selezionato (Alt+F10).
- `@scriba-editor/plugin-collab`
  - `yBinding({ ydoc })`: sincronizzazione documento ↔ Yjs.
  - `collabCursors`: cursori e selezioni degli altri utenti.
  - `CollabProvider` e `collab({ url, documentName, token, user })`: trasporto WebSocket con
    riconnessione e stato osservabile; `collabStatusElement`.
  - `collabCommentStore(provider)`: commenti condivisi tramite il server.
- `@scriba-editor/collab-server`: server di collaborazione compatibile con `y-websocket`, con
  autenticazione, permessi per documento, limiti e persistenza (`attachCollabServer`,
  `listenCollabServer`, `documentFromYjs`).
- `@scriba-editor/plugin-ai`: `aiAssistant({ complete, parse, t, actions })`, risposte in streaming
  con Accetta (un solo passo di annulla), Scarta, Stop e Riprova.
  - Generative UI nel documento: azioni che rispondono con blocchi (`blockAiActions`: Crea una
    tabella, Estrai le attività, Metti in un riquadro). Il modello risponde in NDJSON (un nodo
    JSON per riga); `blocksParser` valida ogni riga con lo schema (`nodeFromJSON`) e con una
    whitelist (tipi di primo livello dell'azione; dentro solo contenitori e testo; mark di sola
    formattazione, niente immagini, menzioni, commenti né link se non richiesti) e limiti su
    blocchi, nodi e profondità. I blocchi compaiono man mano che le righe sono complete.
  - Più versioni tra cui scegliere: un'azione con `variants` (2–5) fa una richiesta per versione
    (`variant`, `variants` nella richiesta), mostra quella scelta e la barra offre il selettore
    "Versione 1 · 2 · 3" (radio, frecce, tasti 1–5); Accetta tiene quella mostrata, Stop le ferma
    tutte, una versione fallita non blocca le altre. `variantAiActions()` (Riscrivi e Riassumi con
    tre proposte), `selectVariant`, `MAX_VARIANTS`.
  - Per il backend: la richiesta porta `output: "blocks"` e `blocks`; `aiBlocksPrompt` e
    `aiBlocksJsonSchema` descrivono il formato al modello.
- `@scriba-editor/plugin-comments`
  - Commenti con discussioni, risposte, risolvi/riapri e pannello laterale (Ctrl/Cmd+Alt+M).
  - `CommentStore` e `createMemoryCommentStore`.
  - Modifiche proposte (track changes): `suggestionMarks`, `suggestionsPlugin`,
    `resolveSuggestion`, `resolveAllSuggestions`.
- `@scriba-editor/plugin-mention`: menzioni `@persona` con sorgente dati asincrona.
  - Nodo `mention` (`mentionNodes`) inline e atomico, con `id` e `label`; in HTML
    `<span class="scriba-mention" data-mention-id="…">@Nome</span>`, in Markdown `@Nome`.
  - `mentions({ search, t, debounce, maxResults, timeout })` e `mentionKeymap()`: "@" a inizio
    riga o dopo uno spazio apre l'elenco; `search(query, signal)` è dell'integratore, una
    ricerca più recente annulla la precedente e le risposte in ritardo vengono ignorate.
  - Scegliere una menzione è un passo di annulla a sé.
- `@scriba-editor/plugin-permissions`: blocchi protetti.
  - `withBlockIds`: id opzionale dei blocchi (`data-block-id`), assegnato dall'integratore.
  - `blockPermissions({ canEdit, t, allowMarks, trusted, onRefused })`: un blocco con
    `canEdit(id) === false` non si modifica, non si cancella e non si duplica. Restano possibili
    lettura, selezione e commenti. Avviso letto dagli screen reader; le modifiche remote della
    collaborazione passano.
  - Gli id incollati vengono tolti; quando un blocco viene diviso, l'id resta a un solo pezzo.
  - `checkBlockEdits(prima, dopo, regole)` per il server, `transactionAllowed(tr, regole)`.
- Node view (nodi disegnati da un componente):
  - `@scriba-editor/view`: opzione `nodeViews` per i nodi atomici (`dom`, `update`, `selectNode`,
    `deselectNode`, `stopEvent`, `destroy`) e `view.nodeDOM(pos)`. Mutazioni ed eventi dei
    controlli interni restano al componente. L'HTML esce sempre da `toHTML`.
  - `@scriba-editor/vue`: `vueNodeView(Componente, { t, appContext })`, opzione `nodeViews` di
    `useScriba` e di `<ScribaEditor>`, componente d'esempio `TaskView`.
  - Node view con contenuto modificabile: la node view fornisce `contentDOM`, dove l'editor
    disegna e modifica il contenuto del nodo come altrove; il resto resta del componente
    (`contenteditable="false"`). In Vue: `<NodeViewContent />`.
  - `@scriba-editor/ui`: barra dei menu `<scriba-menubar>` sopra la toolbar, come TinyMCE (File, Modifica,
    Visualizza, Inserisci, Formato, Strumenti, Tabella). Pattern WAI-ARIA menubar; riusa i controlli
    della toolbar (i menu diventano sottomenu, stessi permessi); `'|'` separa i gruppi. Nuove voci
    `clearFormatItem` (rimuovi formattazione, link e commenti restano) e `selectAllItem`.
  - Menu del tasto destro come TinyMCE: `contextMenu(view, { sections })` in `@scriba-editor/ui`,
    sezioni `linkContextMenu` (modifica, rimuovi, apri in nuova scheda con `noopener`),
    `imageContextMenu` (il clic destro seleziona l'immagine) e `tableContextMenu` (sottomenu
    Cella, Riga, Colonna; proprietà ed elimina tabella). Dove nessuna sezione si applica, e con
    Ctrl (Cmd su macOS), resta il menu del browser; tasto menu e Maiusc+F10 lo aprono al cursore.
    `MenuPopup.openAt(x, y)`, `popupEntries`, `withoutPressed`.
  - Taglia, Copia, Incolla e Incolla come testo nel menu Modifica, come TinyMCE
    (`clipboardItems`). Copia e taglia usano l'evento `copy` del browser (riempito dal
    serializzatore), poi l'API Clipboard; Incolla legge gli appunti con l'API Clipboard (il
    browser può chiedere il permesso) e, se il browser rifiuta, un messaggio indica Ctrl+V.
- `@scriba-editor/view`: `view.clipboardContent()` e `view.paste({ html, text, files })`: stesso
  percorso dell'evento `paste` (documento inerte, pulizia dei plugin, parser dello schema).
- `@scriba-editor/plugin-hr`: linea orizzontale (`<hr>`) e interruzione di pagina
  (`<hr class="scriba-page-break">`, nuova pagina in stampa e in Word), come i plugin hr e
  pagebreak di TinyMCE. Menu Inserisci, comandi "/", Markdown `---`. Nessun attributo: altre
  classi e attributi di un `<hr>` vengono scartati, anche da `sanitize-server`.
- `@scriba-editor/plugin-datetime`: Inserisci ▸ Data/ora, come insertdatetime di TinyMCE: ora, data
  ISO, data estesa e breve nella lingua della pagina, inserite come testo semplice. Le voci
  mostrano l'ora del momento in cui si apre il menu (`live` nelle voci dei menu di `@scriba-editor/ui`).
- `@scriba-editor/react`: wrapper React 18/19, `<ScribaEditor value onChange>` (HTML o JSON, `editable`,
  `locale`, `toolbar`, `ref` con `getContent`/`setContent`/`focus`) e hook `useScriba()`; funziona
  con `StrictMode`. Testato in jsdom e nei tre browser con la CSP rigida (`e2e/react.spec.ts`).
- `@scriba-editor/view`: `parseContent`, `serializeContent` e `sameContent` (prima nel wrapper Vue, che
  continua a esportarli), condivisi da Vue, React e build CDN.
- `@scriba-editor/browser`: Scriba in qualsiasi pagina senza framework né build: `scriba.iife.js`
  (globale `Scriba`, ~84 KB gzip con il preset completo), `scriba.js` (modulo ES) e `scriba.css`;
  `Scriba.createEditor(destinazione, { content, preset, toolbar, locale, onChange, upload })`.
  Testato in jsdom e nei tre browser con la CSP rigida (`e2e/cdn.spec.ts`).
- Preparazione alla pubblicazione su npm: `publishConfig.access: public` in tutti i pacchetti e
  guida `RELEASING.md` (organizzazione npm, 2FA, provenance dalla CI, verifiche, versione).
- Formattazione mancante rispetto a TinyMCE (tag, attributi e valori approvati il 2026-10-19):
  - `@scriba-editor/core`: mark `superscript`/`subscript` (`<sup>`/`<sub>`, si escludono), Ctrl/Cmd+. e
    Ctrl/Cmd+,; `insertNonBreakingSpace` (Ctrl/Cmd+Maiusc+Spazio); stili tipizzati `line-height`
    (1, 1.15, 1.5, 2) e `list-style-type` (disc, circle, square).
  - `@scriba-editor/plugin-text-style`: interlinea (`lineHeightMenu`, `setLineHeight`) e direzione del
    testo (`directionItems`, `setTextDirection`: `dir="rtl"`; da sinistra a destra è il
    default e non scrive l'attributo, così il `dir="ltr"` di Google Docs non sporca l'HTML).
  - `@scriba-editor/plugin-list`: stili degli elenchi come advlist (`listStyleMenus`, `setListStyle`):
    puntato disc/circle/square, numerato 1/a/A/i/I (attributo `type`), letti anche dagli stili
    di Word.
  - `@scriba-editor/ui`: pulsanti Apice e Pedice in `markItems`, `nonBreakingSpaceItem`.
  - `@scriba-editor/plugin-file`: apice e pedice anche nell'export Word.
  - `@scriba-editor/plugin-link`: ancore come anchor di TinyMCE (`withAnchors`, `anchorToolbarItem`,
    `setAnchor`): `id="anchor-<nome>"` su paragrafi e titoli, solo con il prefisso fisso e un nome
    sicuro (contro il DOM clobbering); nome unico nel documento; i link puntano a `#anchor-<nome>`.
  - `@scriba-editor/plugin-autosave` (nuovo): bozza salvata nel browser mentre si scrive, come autosave di
    TinyMCE (`autosave`, solo dopo la prima modifica, chiave per documento, limite di dimensione);
    "Ripristina l'ultima bozza" nel menu File (`restoreDraftItem`, annullabile); la bozza rientra
    solo tramite `nodeFromJSON` (input non fidato); `clearDraft` dopo il salvataggio vero.
  - `@scriba-editor/plugin-link`: link automatici come autolink di TinyMCE (`autolink`): dopo uno spazio
    o Invio, `https://…`, `www.…` e gli indirizzi email diventano link (whitelist degli URL; mai
    altri protocolli, mai nel codice); Ctrl+Z dopo lo spazio toglie il link e lascia il testo.
  - `@scriba-editor/plugin-details` (nuovo): sezioni comprimibili come accordion di TinyMCE
    (`<details>`/`<summary>`, solo l'attributo `open`): `detailsNodes`, `insertDetails`,
    `removeDetails`, `toggleDetailsOpen`, `detailsToolbarItem`, `detailsSlashItem`. Nell'editor
    una vista (`detailsNodeView`) con il pulsante apri/chiudi; Invio nel titolo passa al
    contenuto, Backspace in una sezione vuota la toglie, `detailsAutoOpen` apre la sezione quando
    il cursore entra nel contenuto nascosto (ricerca, annulla). Incluso nel preset di
    `@scriba-editor/browser`.
  - `@scriba-editor/plugin-visual-aids` (nuovo): "Mostra blocchi" e "Mostra caratteri invisibili" come
    visualblocks e visualchars di TinyMCE (`visualAids`, `visualAidsItems`), solo nell'editor:
    l'HTML non cambia.
  - `@scriba-editor/plugin-embed` (nuovo): media come il plugin media di TinyMCE, con whitelist.
    - Servizi in `<iframe>` (`embedNodes`): YouTube in modalità privacy avanzata, Vimeo,
      Dailymotion, Spotify (brani, album, playlist, episodi) e Google Maps; solo l'indirizzo esatto
      del player, ricostruito dal riferimento controllato, con `sandbox`, `referrerpolicy` e
      `loading` fissi. Nell'editor una scheda (`embedNodeView`): il player non viene caricato
      mentre si scrive.
    - File video e audio (`mediaNodes`: `<video controls>`, `<audio controls>`), indirizzo https o
      relativo; mai `autoplay`, `poster`, `data:`, `blob:`. Nell'editor il player vero
      (`mediaFileNodeView`).
    - Dialog unico Inserisci ▸ Media (`openMediaDialog`): accetta i link soliti (youtube.com/watch,
      youtu.be, vimeo.com, dai.ly, open.spotify.com), il codice «Incorpora» di Google Maps,
      l'indirizzo di un file, oppure carica un file con la tua funzione `upload`.
  - `@scriba-editor/plugin-statusbar` (nuovo): barra di stato come quella di TinyMCE: percorso
    dell'elemento (`createElementPath`, un pulsante per blocco che lo seleziona) e maniglia di
    ridimensionamento (`createResizeHandle`: trascinamento, frecce, Esc per l'altezza automatica;
    altezza impostata via CSSOM).
  - `@scriba-editor/plugin-save` (nuovo): pulsante Salva e Ctrl/Cmd+S come il plugin save di TinyMCE
    (`savePlugin`, `saveKeymap`, `saveItem`): chiama la tua funzione, attivo solo con modifiche
    non salvate, mai due salvataggi insieme; un errore lascia il documento "non salvato".
  - `@scriba-editor/plugin-text-style`: maiuscole e minuscole come Case Change di TinyMCE (`caseMenu`,
    `changeCase`: minuscolo, MAIUSCOLO, Iniziali Maiuscole, Maiuscola a inizio frase), con le
    regole della lingua, la formattazione mantenuta e un passo di annullamento ciascuno.
  - `@scriba-editor/plugin-text-style`: stili con le classi del sito come style_formats di TinyMCE
    (`withBlockClasses`, `classMarks`, `classFormatsMenu`, `setBlockClass`): solo le classi
    elencate dall'integratore (approvato il 2026-10-26), una per blocco o per testo.
  - `@scriba-editor/plugin-footnotes` (nuovo): note a piè di pagina come Footnotes di TinyMCE: richiami
    `<sup><a href="#fn-N" id="fnref-N">`, elenco `<ol class="scriba-footnotes">` in fondo;
    numeri in ordine di lettura e note allineate in automatico (anche dopo incolla, annulla,
    collaborazione), Ctrl+Alt+F, vai alla nota e ritorno.
  - `@scriba-editor/plugin-toc` (nuovo): indice dei contenuti come Table of Contents di TinyMCE
    (`<ol class="scriba-toc">` di link alle ancore dei titoli), aggiornato con i titoli; i titoli
    senza ancora la ricevono, quelle esistenti non cambiano.
  - `@scriba-editor/plugin-merge-tags` (nuovo): campi di unione come Merge Tags di TinyMCE
    (`<span data-merge-tag="nome">{{nome}}</span>`): menu, suggerimenti dopo `{{`,
    `fillMergeTags` per l'unione (valori come testo), `mergeTagsIn`.
  - `@scriba-editor/plugin-mention`: il menu di suggerimenti è ora un motore generico
    (`createSuggestion`), usato da `@` e da `{{`; API delle menzioni invariata.
  - `@scriba-editor/core`: `withAttr` e `withClass` per decorare l'output di altri nodi (prima copiati in
    più plugin); il parser, quando il nodo di una regola non può stare in quel punto, prova la
    regola successiva (niente testo perso).
  - `@scriba-editor/plugin-math` (nuovo): formule come il plugin math di TinyMCE: LaTeX nel documento,
    MathML nell'HTML generato da KaTeX 0.19.0 (approvato il 2026-10-26; passato dall'integratore
    con `createMathNodes(katex)`), `trust: false`, limiti contro le macro ricorsive, cache delle
    formule già disegnate. Dell'HTML in ingresso si legge solo l'annotazione LaTeX. Dialog con
    anteprima dal vivo, in linea o su una riga a sé; nell'editor il MathML vero.
  - `@scriba-editor/sanitize-server`: l'adattatore parse5 espone gli elementi MathML come il DOM del
    browser (il parser legge da un `<math>` solo l'annotazione LaTeX, se lo schema ha le
    formule; altrimenti lo scarta).
  - `@scriba-editor/core`: il parser accetta `<iframe>`, `<video>`, `<audio>` e `<math>` solo come
    nodo foglia di uno schema che ha una regola per essi (senza leggerne il contenuto come testo); regola URL
    `media` (solo https o relativo); il serializzatore non scrive mai `srcdoc` né `autoplay` e
    rifiuta un `<iframe>` senza `sandbox`.
  - `@scriba-editor/plugin-format-painter` (nuovo): copia formato come il Format Painter di TinyMCE.
    Il pulsante copia la formattazione al cursore e la dà al clic o alla selezione successiva
    (una volta; Esc o di nuovo il pulsante per annullare); Ctrl+Alt+C copia, Ctrl+Alt+V
    applica. Copia i mark di formattazione (non link né commenti) e, per i blocchi selezionati
    per intero, tipo (paragrafo/titolo e livello), allineamento, rientro, interlinea,
    direzione e classe; mai `id`. Un passo di annullamento; cursore del tema e messaggio per
    i lettori di schermo mentre aspetta. Anche nel preset CDN completo.
  - `@scriba-editor/ui`: `isFormattingMark`, lo stesso criterio di "Rimuovi formattazione".
  - `@scriba-editor/plugin-a11y-checker` (nuovo): verifica accessibilità come l'Accessibility
    Checker di TinyMCE, su WCAG 2.2 livello A, AA (predefinito) o AAA. Strumenti ▸
    "Verifica accessibilità…" (anche in sola lettura, senza correzioni) apre un dialog con un
    problema alla volta: selezionato ed evidenziato nel testo, spiegazione semplice, criterio
    WCAG con il link alla pagina del W3C, correzione; Precedente / Successivo / Ignora (per la
    sessione). Controlli: immagine senza testo alternativo (o con nome di file o parola
    generica, o troppo lungo), link senza testo o con testo generico ("clicca qui"), due link
    uguali vicini, titolo vuoto o con livello saltato, paragrafo in grassetto usato come
    titolo, elenco scritto a mano ("- uno", "1. due"), tabella senza intestazioni, intestazione
    vuota, tabella senza didascalia, video o mappa senza titolo, contrasto del testo colorato
    (anche su evidenziazione o sfondo della cella; testo grande a 3:1) con colore suggerito
    della stessa tinta, testo giustificato (AAA). Correzioni in un clic o con un campo, ognuna
    un passo di annullamento. `checkAccessibility(doc, options)` è pura e senza DOM: serve
    anche sul server, per esempio per non salvare un documento con errori. Anche nel preset
    CDN completo (pulsante nella toolbar).
  - `@scriba-editor/plugin-image`: modifica foto come l'Enhanced Image Editing di TinyMCE.
    Menu contestuale dell'immagine ▸ "Modifica foto…" (o il pulsante contestuale
    `imageEditToolbarItems`) apre un dialog con anteprima: ruota a sinistra/destra, rifletti in
    orizzontale/verticale, ritaglio trascinando il riquadro o le sue maniglie (mouse, penna,
    dita) oppure scrivendo posizione e misure in pixel (da tastiera), con proporzioni libere,
    originali, quadrate, 4:3 o 16:9; luminosità, contrasto e saturazione. Disegnato con il
    canvas nativo, senza dipendenze. Il risultato è un file nuovo (JPEG e WebP restano tali, il
    resto diventa PNG) che passa dalla funzione `upload`; senza `upload` diventa un URL `data:`
    entro il limite dello schema. Un solo passo di annullamento; la larghezza mostrata nel
    documento mantiene la scala. Le immagini di altri siti si modificano solo se servite con
    CORS; altrimenti il dialog lo spiega. `openImageEditor`; funzioni pure `rotate`, `flip`,
    `aspectCrop`, `resizeCrop`, `editMatrix`, `adjustPixels`, `outputType`.
  - `@scriba-editor/plugin-table`: ordinamento delle righe per la colonna del cursore, crescente o
    decrescente, come le tabelle avanzate di TinyMCE (menu Tabella e menu contestuale ▸ Colonna).
    Le righe d'intestazione in alto restano; numeri letti nella lingua del contenuto (`lang`
    attorno all'editor: 1.234,5 in italiano), testo in ordine alfabetico senza badare a maiuscole
    e accenti ("2" prima di "10"); celle vuote sempre in fondo; valori uguali nell'ordine di
    prima. Ogni riga si sposta intera con la sua formattazione; il cursore segue la sua riga; un
    passo di annullamento. Non disponibile con celle unite su più righe. `sortTable`,
    `compareCellText`, `parseLocaleNumber`.
  - `@scriba-editor/i18n`: interfaccia in francese (`fr`), tedesco (`de`) e spagnolo (`es`), con nomi dei
    tasti locali (Strg, Umschalt, Maj, Mayús…). Si importano come oggetti
    (`createTranslator(fr)`, `locale: fr` nei componenti), così le lingue non usate restano fuori
    dal bundle; `createTranslator('it' | 'en')` resta per nome. `@scriba-editor/browser` le riconosce
    anche per nome (`locale: 'fr'`, `'de-AT'`…). Un test controlla per ogni lingua chiavi,
    segnaposto `{nome}` e assenza di markup.
  - Modalità inline come quella di TinyMCE: opzione `inline` di `createEditor`
    (`@scriba-editor/browser`) e dei componenti Vue e React, `inlineToolbar(contenitore, toolbar)` in
    `@scriba-editor/ui`. Il testo prende gli stili della pagina (niente riquadro, bordo tratteggiato
    solo con il focus); la barra compare solo mentre l'editor ha il focus (anche nei suoi menu),
    sopra il testo, sotto se sopra non c'è spazio, agganciata in cima alla finestra quando il
    testo è più alto dello schermo e scorre. Alt+F10 dal testo entra nella barra, Esc torna al
    testo. Posizioni via CSSOM (CSP rigida).
  - Uso con il dito (telefoni e tablet): toccare fuori da un menu lo chiude; la pressione lunga
    sul testo lascia il menu di sistema (seleziona, copia, incolla) e apre il menu contestuale
    solo su immagini e altri elementi; il bubble menu dopo un tocco va sotto la selezione, lasciando
    sopra il posto al menu di sistema; il bordo di una cella si trascina col dito (zona di presa
    più larga, anche appena oltre il bordo) senza far scorrere la pagina; la barra inline segue
    la parte visibile della finestra (tastiera sullo schermo, zoom); percorso degli elementi e
    maniglia della barra di stato grandi almeno 2rem con il tocco.
  - Un `README.md` per ogni pacchetto (in italiano): installazione, esempio d'uso, cosa
    esporta, scorciatoie, note di sicurezza e accessibilità. Gli esempi sono stati compilati
    con `tsc` contro le API vere.
  - Verifica automatica dell'accessibilità (`e2e/a11y.spec.ts`, axe-core, solo sviluppo):
    WCAG 2.2 A/AA su editor, menu, ogni dialog, tema scuro e pagine inline/CDN/React nei tre
    browser.
  - Barra degli strumenti fissa in alto mentre il testo scorre, come `toolbar_sticky` di
    TinyMCE: opzione `stickyToolbar` di `createEditor` o classe `scriba-sticky` sul contenitore
    (Vue: `class`, React: `className`); `--scriba-sticky-offset` lascia spazio a un'intestazione
    fissa della pagina.
  - `@scriba-editor/plugin-revisions` (nuovo): cronologia versioni come la Revision History di
    TinyMCE. File ▸ "Cronologia versioni…" apre un dialog con le versioni salvate dal
    tuo server (data, autore, etichetta; dalla più recente) e l'anteprima di quella scelta,
    confrontata con il documento attuale: blocchi abbinati, poi parola per parola dentro i
    paragrafi, anche in elenchi e tabelle (righe intere); aggiunto in verde sottolineato, tolto
    in rosso barrato (non solo colore). Differenza precedente / successiva, lette ai lettori di
    schermo; casella per vedere la versione com'era. "Ripristina questa versione" sostituisce il
    documento in un passo di annullamento; disabilitato in sola lettura, dove il confronto resta
    disponibile. Contenuti HTML o JSON, input non fidato (parser dello schema, limite di
    lunghezza); versioni caricate quando scelte, risposte lente ignorate. Funzioni pure
    `diffDocs`, `diffSequence`, `slideEdits`, `parseRevision`. La demo tiene le ultime 20
    versioni salvate nel browser.
  - `@scriba-editor/plugin-template` (nuovo): modelli di documento come il plugin template di
    TinyMCE. Inserisci ▸ "Modello…" apre un dialog con l'elenco dei modelli (pulsanti radio,
    si sceglie con le frecce), la descrizione e un'anteprima in sola lettura disegnata da una
    `EditorView`; Invio o "Inserisci" lo mette al cursore. I blocchi del modello restano
    interi (il paragrafo al cursore viene diviso; un paragrafo vuoto, un documento vuoto o
    tutto selezionato vengono sostituiti); dove non stanno (cella, blocco di codice) il
    contenuto si adatta come un incolla. Un passo di annullamento. Elenco e contenuti anche
    asincroni (caricati dal server quando servono, con messaggio di caricamento e di errore;
    una risposta lenta per un modello non più scelto viene ignorata). Segnaposto `{{nome}}`
    nel testo, con `date` e `time` già pronti nella lingua scelta: i valori entrano sempre come
    testo, mai come markup, e non toccano gli attributi. L'HTML dei modelli è input non fidato:
    documento inerte e parser dello schema, massimo `MAX_TEMPLATE_LENGTH` caratteri.
    `parseTemplate`, `insertTemplate`, `fillPlaceholders`, `templateToolbarItem`,
    `openTemplateDialog`. Nel preset CDN completo con l'opzione `templates`; icona `template`
    in `@scriba-editor/ui`.
- `@scriba-editor/plugin-help`: menu "Aiuto" con le scorciatoie da tastiera, come il plugin help di
  TinyMCE (Alt+0, anche in sola lettura). `helpItem`, `helpKeymap`, `openHelpDialog`; gruppi
  `shortcutsFromItems` (le scorciatoie di toolbar e menu, con le loro etichette),
  `editingHelp`, `markdownHelp`, `navigationHelp`. Dialog con una tabella per gruppo e ricerca.
- `@scriba-editor/plugin-file`: menu "File" come in TinyMCE, tutto nel browser.
  - Apri (.docx, .html, .md, .txt), anche trascinando il file; prima chiede conferma se ci sono
    modifiche non salvate.
  - Scarica come HTML, Word (.docx), Markdown e testo; anteprima e stampa (da cui il PDF).
  - Nuovo documento; Ctrl/Cmd+O, Ctrl/Cmd+S, Ctrl/Cmd+P.
  - Dipendenze nuove solo del plugin, caricate quando servono: `mammoth` 1.13.0 (lettura .docx),
    `docx` 9.8.1 (scrittura .docx), `jszip` 3.10.2. Override `mammoth>argparse` 2.0.1: argparse
    serve solo alla riga di comando di mammoth e toglie `sprintf-js` (GHSA-hp3w-g68c-fv3c).
- `@scriba-editor/plugin-callout`: riquadro (`<aside class="scriba-callout" data-callout>`, tipi
  info, consiglio, avviso, pericolo), `toggleCallout`, voce toolbar e voce slash; componente
  d'esempio `CalloutView` in `@scriba-editor/vue`, con il tipo scelto da un gruppo di pulsanti radio.
  - `@scriba-editor/plugin-task`: nodo `task` (titolo, fatto, scadenza), `insertTask`, `taskKeymap`
    (Invio entra nei campi, Spazio segna fatto), voce toolbar e voce slash.
- `@scriba-editor/core`: `arrowAtom` nella `baseKeymap`. Con le frecce si entra in un blocco atomico
  (viene selezionato) e se ne esce verso il testo vicino, invece di saltarlo.
- `@scriba-editor/collab-server`: `canEditBlock` in `AuthResult` e opzioni `schema`/`field`. Un
  aggiornamento che tocca un blocco protetto viene annullato per tutti, mittente compreso
  (`applyGuardedUpdate`).

- Prestazioni (CLAUDE.md §7): benchmark del core su un documento da 1 MB in
  `packages/core/bench` (`pnpm bench`, con soglie: digitazione, Invio, grassetto, annulla;
  parsing, serializzazione, JSON), `pnpm test:perf` (Playwright, a parte dalla suite e2e: un
  tasto in un documento da 1 MB sotto i 16 ms, mediana, nei tre browser) e `pnpm size` (peso
  minificato e gzip; il core deve restare sotto i 60 KB gzip: oggi 25 KB, core + view 35,6 KB).

### Modificato

- **Nome dei pacchetti:** da `@scriba/*` a **`@scriba-editor/*`**, perché lo scope `@scriba` su npm
  appartiene a un altro autore. Cambia solo il nome da installare e da importare; il prodotto si
  chiama ancora Scriba e il globale dello script CDN resta `Scriba`.
- CI su GitHub Actions: controlli ed e2e a ogni push; pubblicazione su npm con _provenance_
  da un tag `v*` (`RELEASING.md`). Dependabot per dipendenze e azioni.
- **Licenza:** da MIT ad **Apache 2.0**. Ogni pacchetto contiene ora `LICENSE` e `NOTICE`.
  `NOTICE` attribuisce il progetto a Mario Trombino e va mantenuto in ogni ridistribuzione o
  opera derivata. Anche `scriba.js` e `scriba.iife.js` (CDN) riportano l'attribuzione in testa.
- Pacchetti pronti per npm, verificati installando gli archivi in un progetto separato (Vite,
  Vue, React, script, Node; TypeScript con risoluzione `bundler` e `node16`):
  - tutti i `package.json` hanno `repository`, `homepage` e `bugs` (GitHub);
  - `@scriba-editor/collab-server` e `@scriba-editor/sanitize-server` dichiarano `engines.node >= 22`;
  - `@scriba-editor/browser` include tutto il codice nel proprio bundle, quindi installa come
    dipendenze solo i pacchetti citati dai suoi tipi (prima erano 25);
  - nei tipi di `@scriba-editor/browser` non c'è più l'import del CSS;
  - i tipi di `@scriba-editor/vue` importano `./ScribaEditor.vue.js` e si risolvono anche con
    `moduleResolution: node16`;
  - `@scriba-editor/collab-server` dichiara `@types/ws` tra le dipendenze (i suoi tipi usano `ws`);
  - le mappe sorgente includono il codice TypeScript originale (`inlineSources`): prima
    puntavano a file `src/` non pubblicati.
- `@scriba-editor/plugin-permissions`: una selezione che contiene blocchi protetti non viene più
  rifiutata per intero. Scrivere, Canc/Backspace, taglia e incolla cancellano tutto il resto
  (un blocco protetto selezionato solo in parte resta intero) e il testo va dove iniziava la
  selezione, in un solo passo di annullamento; Ctrl+A e poi scrivere funziona anche con un blocco
  protetto. Funzioni `deleteKeepingLocked`, `deleteSelectionKeepingLocked`, `typeKeepingLocked`,
  `pasteKeepingLocked`. Il controllo finale resta `transactionAllowed`: se il risultato toccasse
  un blocco protetto, la modifica viene rifiutata come prima (test fuzz in
  `permissions/test/edit.test.ts`, nella suite di sicurezza).
- `@scriba-editor/plugin-permissions`: anche la formattazione (grassetto, corsivo, colori…) di una
  selezione che contiene blocchi protetti si applica al resto invece di essere rifiutata; Ctrl+B
  una seconda volta toglie il grassetto anche se il testo protetto non lo ha mai avuto.
  `marksAroundLocked`. Il blocco protetto da solo resta non formattabile.
- `@scriba-editor/core`: nuovo hook dei plugin `rewriteTransaction(tr, state)`: prima del filtro un
  plugin può sostituire la transazione con una equivalente che accetta (eredita metadati e
  tempo e passa comunque da tutti i `filterTransaction`). `toggleMark` segna la sua
  transazione con il metadato `TOGGLE_MARK`.
- `@scriba-editor/view`: nuova prop dei plugin `handleDeleteSelection(view)`, chiamata prima di
  cancellare una selezione per taglia o per un evento di input del browser.
- **Incompatibile** — `@scriba-editor/plugin-image`: l'attributo `alt` delle immagini è `null` quando
  il testo alternativo manca e `''` quando l'immagine è decorativa. Prima un'immagine senza
  `alt` diventava `alt=""` (decorativa) e nessuno se ne accorgeva; ora resta senza `alt`
  nell'HTML finché qualcuno non la descrive, e la verifica accessibilità la segnala. Anche
  l'upload senza testo alternativo lascia `alt` a `null`.
- `@scriba-editor/view`: il nodo selezionato riceve `scriba-selected-node` anche quando l'editor non
  ha il focus (per esempio se lo seleziona un dialog).
- `@scriba-editor/themes`: variabile `--scriba-warning` (contrasto AA in chiaro e in scuro).

- Prestazioni con documenti grandi (un tasto in 1 MB di testo, mediane: Chromium ~10 ms,
  Firefox da ~14–22 a ~11 ms, WebKit da ~15–17 a ~12 ms):
  - `@scriba-editor/view`: la riconciliazione salta i blocchi identici all'inizio e alla fine e lavora
    solo sulla parte cambiata; l'evidenziazione del nodo selezionato non cerca più in tutto il
    documento; `contenteditable` e `aria-readonly` si riscrivono solo quando cambiano.
  - `@scriba-editor/ui`: la toolbar scrive attributi, testi e `tabIndex` solo quando cambiano.
  - `@scriba-editor/core`: `canReplace` per le espressioni come `"block+"` controlla solo i nodi nuovi
    e il conteggio, non tutti i figli (i pulsanti elenco/citazione/codice si aggiornano a ogni
    tasto); stesso esito del confronto completo.

- Ruolo "commentatore" (sola lettura, ma può commentare):
  - `@scriba-editor/core`: opzione `annotation` dei mark (il mark commento la usa), `isAnnotationOnly(tr)`,
    `runKeymaps(..., { readOnly, canAnnotate })`.
  - `@scriba-editor/view`: opzione `canAnnotate`. I commentatori hanno il cursore (selezione da tastiera)
    con `aria-readonly`; in sola lettura nessun testo scritto dal browser (IME, correttore) cambia
    il documento.
  - `@scriba-editor/ui`: voci `annotates`, attive per i commentatori; passano solo transazioni che
    toccano annotazioni.
  - `@scriba-editor/collab-server`: `canComment` in `AuthResult`; livello `comment` comunicato al client
    (`provider.canComment`); aggiornamenti dei commentatori accettati solo se toccano annotazioni
    (`applyAnnotationUpdate`), altrimenti annullati per tutti; canale commenti aperto ai
    commentatori.
- Sola lettura (`editable: () => false`):
  - `@scriba-editor/core`: opzione `readOnly` di `keymap()` e di `runKeymaps()`. In sola lettura girano
    solo le keymap marcate `readOnly: true`, e nessuna transazione che cambia il documento.
  - `@scriba-editor/ui`: voci `readOnly` per pulsanti e menu (trova, schermo intero, sorgente),
    attive anche in sola lettura.
  - `@scriba-editor/view`: l'area resta raggiungibile con Tab (`tabindex="0"`).
  - Da registrare con `readOnly: true`: `findReplaceKeymap` e `fullscreenKeymap`.
- `@scriba-editor/plugin-markdown`: le foglie inline con `leafText` (es. menzioni) escono come testo.
- `@scriba-editor/core`: `textBetween` separa anche i blocchi atomici (es. attività) dal testo vicino.
- `@scriba-editor/core`, cronologia: le transazioni aggiunte dai plugin (`appendTransaction`) fanno
  parte dello stesso passo di annulla della transazione che le ha generate. Esempio: una
  battitura trasformata in proposta si annulla con un solo Ctrl+Z.
- `@scriba-editor/core`, cronologia: sostituire blocchi interi (tabella ricostruita, documento dalla
  vista sorgente) è sempre un passo di annulla a sé, mai unito alla digitazione.
- `@scriba-editor/plugin-statusbar`, tema: la maniglia per ridimensionare l'editor ha la classe
  `scriba-statusbar-resize` (prima `scriba-resize-handle`, la stessa delle maniglie delle
  immagini). **Incompatibile** per chi ne cambiava lo stile.
- `@scriba-editor/ui`: i menu si chiudono al `pointerdown` fuori da loro (prima `mousedown`, che dopo
  un tocco arriva in ritardo o non arriva).
- `@scriba-editor/plugin-code-block`: la scorciatoia è Ctrl+Alt+Maiusc+C, perché Ctrl+Alt+C in Chrome apre
  gli strumenti per sviluppatori.

### Corretto

- `@scriba-editor/plugin-autosave`: "Ripristina l'ultima bozza" non faceva nulla in un documento con
  blocchi protetti, perché sostituiva tutto il documento. Ora cambia solo i blocchi diversi
  (`draftTransaction`); se la bozza cambia davvero un blocco protetto, con il traduttore
  (`restoreDraftItem(options, t)`) un dialog spiega perché non si può ripristinare. La bozza ora
  viene scritta subito anche quando si ricarica o si chiude la pagina (`pagehide`) o la si
  nasconde (`visibilitychange`): prima le modifiche degli ultimi istanti andavano perse.
- `@scriba-editor/plugin-file`: "Nuovo documento" e "Apri" in un documento con blocchi protetti
  (`blockPermissions`) non facevano nulla dopo "Continua senza salvare": la sostituzione veniva
  rifiutata in silenzio. Ora l'editor lo verifica prima di chiedere e mostra un dialog che spiega
  perché il documento non si può sostituire.
  Nuova opzione `onNewDocument` di `FileOptions`: "Nuovo documento" la chiama (dopo la conferma
  delle modifiche non salvate) invece di svuotare il documento, così l'applicazione crea un
  documento davvero nuovo, con il suo id e i suoi permessi. La demo la usa con un nuovo
  `EditorState`.
- Dipendenze: `markdown-it` 15.0.3 in `@scriba-editor/plugin-markdown` (due avvisi di negazione del
  servizio su 15.0.0–15.0.2, uno alto) e `undici` 8.12.2 per jsdom, solo nei test (tre avvisi su
  8.0.0–8.12.1). `pnpm audit`: nessuna vulnerabilità nota.
- `@scriba-editor/sanitize-server`: l'HTML era analizzato come frammento, mentre l'editor lo analizza
  come documento intero (`DOMParser`); con un `<noscript>` all'inizio i due risultati
  divergevano (il browser recuperava il contenuto, il server lo scartava). Ora anche il server
  analizza un documento e ne legge il `<body>`: stesso albero da entrambe le parti, regola
  contro la mutation XSS.
- `@scriba-editor/ui`: scorrere dentro un menu (es. un menu Formato lungo) chiudeva il sottomenu appena
  aperto; ora lo scorrimento interno a un menu non chiude gli altri, quello della pagina sì.
- `@scriba-editor/core` (parser HTML): il testo libero dentro un nodo che inizia con un titolo
  obbligatorio (es. `<details>`) finiva in un secondo titolo e veniva scartato; ora va in un
  paragrafo. Un nodo a cui manca il primo figlio obbligatorio (es. `<details>` senza `<summary>`)
  perdeva tutto il contenuto; ora riceve un titolo vuoto e tiene il contenuto.

- `@scriba-editor/view`: dopo aver selezionato un blocco o un'immagine (clic sopra), un clic nel testo
  non spostava la selezione: quello che si scriveva dopo sostituiva il nodo. Ora il clic sposta il
  cursore.
- `@scriba-editor/view`: scrivere con un blocco selezionato (linea, tabella…) metteva il testo nel
  paragrafo precedente; ora il blocco diventa un paragrafo con il testo, al suo posto.
- `@scriba-editor/core`: Invio con un blocco selezionato crea un paragrafo dopo (prima, se è il primo
  blocco: così si può scrivere sopra una linea o una tabella in cima). Nuovo comando
  `createParagraphNear` nella `baseKeymap`.

- `@scriba-editor/plugin-ai`: Accetta e Scarta di una risposta fatta di blocchi in mezzo a un paragrafo
  (che lo spezza) fallivano o ricucivano male il testo; ora il ripristino usa i blocchi interi
  che la contenevano, mappati come l'intervallo della risposta. Il ripiego per un blocco che non
  può stare dove va inserisce il testo già validato, mai la risposta grezza.

- In sola lettura il pannello commenti permetteva di accettare o rifiutare le modifiche proposte ed
  eliminare discussioni. Ora accetta e rifiuta richiedono la modifica, le azioni sui commenti il
  permesso di commentare.
- Scorciatoie Markdown, `/` e `@` non funzionavano con l'IME e con le tastiere Android, che
  scrivono il testo da sole. Ora quel testo passa da `handleTextInput` come quello digitato.
- IME: più caratteri letti insieme (due composizioni ravvicinate, per esempio `" @"`) passano
  da `handleTextInput` uno alla volta, come se fossero digitati.
- IME: una composizione che iniziava subito dopo un'altra (spazio, poi una lettera) veniva
  interrotta. La view rileggeva e ridisegnava il blocco mentre l'IME ci stava ancora scrivendo.
- `@scriba-editor/core`: `lift` (e quindi `toggleWrap`/`toggleBlockquote`) andava in `TypeError` con
  una selezione tra due blocchi; ora usa i limiti dell'intervallo.
- Firefox: il primo clic in un editor senza focus metteva il cursore nella posizione
  precedente invece che nel punto cliccato.
- In sola lettura le voci del menu "Altre opzioni" (toolbar stretta) erano attive e
  modificavano il documento.
- Backspace e Canc non uniscono più il testo attraverso il bordo di una tabella; una
  selezione che entra in una cella non sposta testo dentro o fuori dalla tabella.
- Invio su un blocco vuoto dentro una citazione la chiude.
- Tasti, copia, taglia e incolla subito dopo uno spostamento rapido del cursore agiscono sulla
  posizione attuale e non su quella precedente.
- Menu della toolbar non più tagliati; la toolbar non scorre più quando un menu prende il
  focus.
- Dimensione dei file immagine piccoli mostrata in byte.
- `@scriba-editor/plugin-image`: le maniglie per ridimensionare non comparivano per un'immagine in mezzo al
  testo di una riga; con la barra di stato avevano anche l'aspetto della sua maniglia.
- Accessibilità (revisione con axe-core):
  - `@scriba-editor/ui`: le voci di menu prendono il nome dal testo visibile (prima un `aria-label`
    che non comprendeva la scorciatoia mostrata, WCAG 2.5.3); `aria-keyshortcuts` dei menu nel
    formato ARIA (`Control+K`, prima `Mod-k`).
  - Tema: link nel testo leggibili nel tema scuro (prima il blu del browser su fondo scuro);
    pannello dei commenti e barra di stato con lo sfondo del tema; caselle e pulsanti di
    scelta nei dialog da 18px (2.5.8); con la barra fissa il cursore non finisce sotto di essa.
  - `@scriba-editor/plugin-help`: l'elenco delle scorciatoie, che scorre, si raggiunge da tastiera.
  - `@scriba-editor/plugin-word-count`: la cella d'angolo vuota della tabella non è più
    un'intestazione.
- `@scriba-editor/ui`: errore "ResizeObserver loop" nella console sugli schermi stretti, quando la
  barra (o il bubble menu) spostava pulsanti in "Altro"; ora il calcolo avviene al frame dopo.

### Sicurezza

- HTML in ingresso (incolla, `setContent`, import, vista sorgente, trascinamento, Markdown,
  risposte AI, aggiornamenti remoti) sempre analizzato in un documento inerte e ricostruito
  tramite lo schema: ciò che lo schema non conosce viene scartato.
- Whitelist URL (`http:`, `https:`, `mailto:`, `tel:`, relativi) con normalizzazione;
  immagini `data:` solo PNG, JPEG, GIF e WebP, mai SVG.
- Nessun attributo `style` libero: solo stili tipizzati e validati, applicati via CSSOM.
  Compatibile con CSP rigida e Trusted Types (policy `scriba` e `scriba-worker`).
- Le slice JSON accettano nodi incompleti solo come contenuto parziale; `replace()` verifica in
  profondità i nodi inseriti.
- Regex di trova e sostituisci eseguite in un Web Worker interrotto dopo 1 s.
- Collaborazione: identità, autore di commenti e proposte assegnati dal server; aggiornamenti
  remoti validati contro lo schema; limiti su messaggi, frequenza e dimensione del documento.
- File aperti: input non fidato. HTML e Word passano da documento inerte e parser dello schema con
  limiti; i .docx vengono controllati prima di decomprimerli (dimensione dichiarata, numero di voci)
  e `mammoth` non legge mai file collegati (`externalFileAccess: false`).
- Riquadri: diventa riquadro solo un `<aside>` con `data-callout`; il tipo viene da una lista
  chiusa (un valore sconosciuto diventa `info`) e il contenuto passa dallo schema.
- Attività: titolo su una riga (niente caratteri di controllo), data `AAAA-MM-GG` reale, stato
  booleano; nell'HTML solo testo e tre attributi `data-` di forma fissa.
- Blocchi protetti: la regola vale nell'editor ma va ripetuta sul server con `checkBlockEdits`
  (il client non è fidato). Un blocco nuovo non può prendere un id protetto.
- Menzioni: id e nome validati (lunghezza, niente spazi nell'id, niente caratteri di controllo
  o di direzione); risultati della ricerca filtrati e mostrati solo come testo. Il nome è solo
  testo visibile: va risolto l'id sul server (nome attuale, permessi, notifiche).
- I mark di commento e di proposta non finiscono nell'HTML esportato e non si creano con un
  incolla.
- Suite di sicurezza: payload XSS noti, round-trip, fuzzing con `fast-check`, parità tra
  server e browser.
