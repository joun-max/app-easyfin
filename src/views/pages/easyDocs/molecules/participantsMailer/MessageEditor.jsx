import styles from '@/styles/components/MessageEditor.module.css';
import { TextField } from '@mui/material';

export default function MessageEditor({ templates, activeTab, setTemplates }) {
  return (
    <div className={styles.container}>
      {console.log(templates)}
      <label className={styles.label}>Nachricht</label>

      {/* <textarea
        rows={6}
        value={template?.body}
        // onChange={onChange}
        className={styles.textarea}
        deisabled
      /> */}
      <TextField
        fullWidth
        multiline
        rows={4}
        sx={{ fontSize: '12px' }}
        InputProps={{
          sx: {
            fontSize: '12px'
          }
        }}
        value={templates[activeTab?.role]?.body || ''}
        onChange={(e) =>
          setTemplates((prev) => ({
            ...prev,
            [activeTab.role]: {
              ...prev[activeTab.role],
              body: e.target.value
            }
          }))
        }
      />

      <div className={styles.counter}>
        {templates[activeTab?.role]?.body?.length || 0}/{5000}
      </div>
    </div>
  );
}
