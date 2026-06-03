import DocumentListItem from './DocumentListItem';
import styles from '@/styles/components/DocumentListItem.module.css';

export default function DocumentSelectionPanel({
  title,
  selectedCount,
  totalCount,
  documents = [],
  onPreset,
  onSelectAll,
  onClearAll
}) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>
          📋 {title} ({selectedCount}/{totalCount} ausgewählt)
        </span>

        <button
          title="Zurück zur rollenspezifischen Vorauswahl"
          className={`${styles.headerButton} ${styles.primaryHeaderButton}`}
          onClick={onPreset}>
          Vorauswahl
        </button>

        <button
          className={`${styles.headerButton} ${styles.secondaryHeaderButton}`}
          onClick={onSelectAll}>
          Alle
        </button>

        <button
          className={`${styles.headerButton} ${styles.disabledHeaderButton}`}
          onClick={onClearAll}>
          Keine
        </button>
      </div>

      {documents.map((document) => (
        <DocumentListItem key={document.id} {...document} />
      ))}
    </div>
  );
}
