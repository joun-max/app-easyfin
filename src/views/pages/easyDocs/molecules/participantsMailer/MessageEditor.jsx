import styles from '@/styles/components/MessageEditor.module.css';

export default function MessageEditor({ value, onChange, maxLength = 2000 }) {
  return (
    <div className={styles.container}>
      <label className={styles.label}>Nachricht</label>

      <textarea rows={6} value={value} onChange={onChange} className={styles.textarea} />

      <div className={styles.counter}>
        {value?.length || 0}/{maxLength}
      </div>
    </div>
  );
}
