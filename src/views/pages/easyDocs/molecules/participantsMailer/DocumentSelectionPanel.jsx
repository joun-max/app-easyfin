import DocumentListItem from './DocumentListItem';
import styles from '@/styles/components/DocumentListItem.module.css';

export default function DocumentSelectionPanel({
  title,
  selectedCount,
  totalCount,
  documents = [],
  onPreset,
  onSelectAll,
  onClearAll,
  setAction,
  handleDocumentChange
}) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>
          📋 Angehängte Dokumentenliste ({documents.filter((i) => i.checked === true).length}/
          {documents.length} ausgewählt)
        </span>

        <button
          title="Zurück zur rollenspezifischen Vorauswahl"
          className={`${styles.headerButton} ${styles.primaryHeaderButton}`}
          onClick={() => setAction('OWEN')}>
          Vorauswahl
        </button>

        <button
          className={`${styles.headerButton} ${styles.secondaryHeaderButton}`}
          onClick={() => setAction('ALL')}>
          Alle
        </button>

        <button
          className={`${styles.headerButton} ${styles.disabledHeaderButton}`}
          onClick={() => setAction('EMPTY')}>
          Keine
        </button>
      </div>

      {documents.map((document, index) => (
        <DocumentListItem
          key={`${document.name}-${index}`}
          {...document}
          onChange={() => handleDocumentChange(index)}
        />
      ))}
    </div>
  );
}
