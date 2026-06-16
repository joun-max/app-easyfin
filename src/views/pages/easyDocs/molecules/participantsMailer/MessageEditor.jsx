import styles from '@/styles/components/MessageEditor.module.css';
import { Box, Button, Stack, TextField } from '@mui/material';
import { useRef, useState } from 'react';

const AVAILABLE_VARIABLES = [
  {
    key: 'UserName',
    label: 'Email Send to'
  },
  {
    key: 'advisorName',
    label: 'Advisor Name'
  },
  {
    key: 'portalLink',
    label: 'EasyDocs Portal Link'
  },
  {
    key: 'caseId',
    label: 'Case ID'
  },
  {
    key: 'documentList',
    label: 'Document List'
  }
];
export default function MessageEditor({ templates, activeTab, setTemplates }) {
  const bodyRef = useRef(null);
  const [cursorTarget, setCursorTarget] = useState('body');

  const insertVariable = (variable) => {
    const textarea = bodyRef.current;

    if (!textarea || !activeTab?.role) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const currentValue = templates[activeTab.role]?.body || '';

    const newValue = currentValue.substring(0, start) + variable + currentValue.substring(end);

    setTemplates((prev) => ({
      ...prev,
      [activeTab.role]: {
        ...prev[activeTab.role],
        body: newValue
      }
    }));

    setTimeout(() => {
      textarea.focus();

      const cursorPos = start + variable.length;

      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };
  return (
    <div className={styles.container}>
      <Stack direction={'row'} justifyContent="space-between" alignItems={'center'}>
        <p className={styles.p}>Nachricht</p>
        <Box sx={{ display: 'flex', flexDirection: 'roe', gap: 1, flexWrap: 'wrap' }}>
          {AVAILABLE_VARIABLES.map((item) => (
            <Button
              size="small"
              variant="outlined"
              key={item.key}
              sx={{
                marginBottom: '12px',
                justifyContent: 'space-between',
                flexDirection: 'column'
              }}
              onClick={() => insertVariable(`{{${item.key}}}`)}>
              <span>{item.label}</span>

              <code>{`{{${item.key}}}`}</code>
            </Button>
          ))}
        </Box>
      </Stack>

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
        rows={5}
        sx={{ fontSize: '12px' }}
        InputProps={{
          sx: {
            fontSize: '12px',
            padding: '10.5px 8px',
            '& textarea': {
              // resize: 'vertical' // or "both"
            }
          }
        }}
        value={templates[activeTab?.role]?.body || ''}
        onFocus={() => setCursorTarget('body')}
        inputRef={bodyRef}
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
