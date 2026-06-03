import styles from '@/styles/components/ActionFooter.module.css';

export default function ActionFooter({ onBack, onPdf, onSend, sendLabel = 'Alle 3 senden' }) {
  return (
    <div className={styles.footer}>
      <button className={styles.backButton} onClick={onBack}>
        ← Zurück
      </button>

      <div className={styles.actions}>
        <button className={styles.pdfButton} onClick={onPdf}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={styles.pdfIcon}>
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Als PDF
        </button>

        <button className={styles.sendButton} onClick={onSend}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={styles.sendIcon}>
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>

          {sendLabel}
        </button>
      </div>
    </div>
  );
}
