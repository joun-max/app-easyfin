import Translations from '@/layouts/components/Translations';
import styles from '@/styles/components/MessageEditor.module.css';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { toast } from 'react-toastify';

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

const BODY_ONLY_VARIABLES = ['{{documentList}}', '{{portalLink}}'];
export default function MessageEditor({ templates, activeTab, setTemplates }) {
  const bodyRef = useRef(null);
  const subjectRef = useRef(null);
  const [cursorTarget, setCursorTarget] = useState('body');

  const insertVariable = (variable) => {
    if (cursorTarget === 'subject' && BODY_ONLY_VARIABLES.includes(variable)) {
      toast.info(`${variable} gilt nicht für das Fach`);
      return;
    }
    const textarea = cursorTarget === 'body' ? bodyRef.current : subjectRef.current;

    if (!textarea || !activeTab?.role) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    const currentValue =
      cursorTarget === 'body'
        ? templates[activeTab.role]?.body
        : cursorTarget === 'subject'
          ? templates[activeTab.role]?.subject
          : '';

    const newValue = currentValue.substring(0, start) + variable + currentValue.substring(end);

    if (cursorTarget === 'body') {
      setTemplates((prev) => ({
        ...prev,
        [activeTab.role]: {
          ...prev[activeTab.role],
          body: newValue
        }
      }));
    } else if (cursorTarget === 'subject') {
      setTemplates((prev) => ({
        ...prev,
        [activeTab.role]: {
          ...prev[activeTab.role],
          subject: newValue
        }
      }));
    }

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

      <Box mb={2}>
        <Typography as="p" className="form-label">
          <Translations text="COMMON.SUBJECT" />
        </Typography>

        <TextField
          fullWidth
          size="small"
          InputProps={{
            sx: {
              fontSize: '12px',
              // padding: '10.5px 8px',
              '& textarea': {
                // resize: 'vertical' // or "both"
              }
            }
          }}
          value={templates[activeTab?.role]?.subject || ''}
          onFocus={() => setCursorTarget('subject')}
          inputRef={subjectRef}
          onChange={(e) =>
            setTemplates((prev) => ({
              ...prev,
              [activeTab.role]: {
                ...prev[activeTab.role],
                subject: e.target.value
              }
            }))
          }
        />
      </Box>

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
        rows={8}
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
