import styles from '@/styles/components/ActionFooter.module.css';
import { CircularProgress } from '@mui/material';

export default function ActionFooter({ action, back, tabs, loading }) {
  return (
    <div className={styles.footer}>
      <button className={styles.backButton} onClick={() => back(1)}>
        ← Zurück
      </button>

      <div className={styles.actions}>
        {/* <button className={styles.pdfButton} onClick={onPdf}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={styles.pdfIcon}>
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Als PDF
        </button> */}

        <button className={styles.sendButton} onClick={action} disabled={loading}>
          {loading ? (
            <CircularProgress size={14} sx={{ color: '#fff' }} />
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={styles.sendIcon}>
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          )}

          {tabs && Array.isArray(tabs) && tabs.length === 1 && 'Senden'}
          {tabs && Array.isArray(tabs) && tabs.length > 1 && ` Alle ${tabs.length} senden`}
        </button>
      </div>
    </div>
  );
}
