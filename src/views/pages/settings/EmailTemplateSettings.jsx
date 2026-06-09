'use client';

import { useRef, useState } from 'react';
import styles from '@/styles/components/EmailTemplateBuilderl.module.css';
import Translations from '@/layouts/components/Translations';
import { Button, FormControl, TextField, Typography } from '@mui/material';
import MuiModal from '@/views/components/molecules/MuiModal';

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

export default function EmailTemplateSettings({ formik, template }) {
  const [preview, setPreview] = useState(false);
  const [cursorTarget, setCursorTarget] = useState('body');

  // const insertVariable = (key) => {
  //   const variable = `{{${key}}}`;

  //   const currentValue = formik.values[cursorTarget] || '';

  //   formik.setFieldValue(cursorTarget, currentValue + variable);
  // };

  const bodyRef = useRef(null);

  const insertVariable = (variable) => {
    const textarea = bodyRef.current;

    if (!textarea) return;

    const start = textarea.selectionStart;

    const end = textarea.selectionEnd;

    const value = formik.values.body || '';

    const newValue = value.substring(0, start) + variable + value.substring(end);

    formik.setFieldValue('body', newValue);

    setTimeout(() => {
      textarea.focus();

      const cursorPos = start + variable.length;

      textarea.setSelectionRange(cursorPos, cursorPos);
    }, 0);
  };

  return (
    <div className={styles.container}>
      {/* LEFT */}

      <div className={styles.editor}>
        <div>
          <FormControl fullWidth>
            <Typography as="label" className="form-label">
              <Translations text="COMMON.SUBJECT" />
            </Typography>

            <TextField
              fullWidth
              size="small"
              name="subject"
              value={formik.values?.subject}
              onChange={formik.handleChange}
              error={formik.touched.subject && Boolean(formik.errors.subject)}
              helperText={formik.touched.subject && formik.errors.subject}
            />
          </FormControl>
        </div>

        <div>
          <FormControl fullWidth>
            <Typography as="label" className="form-label">
              <Translations text="COMMON.BODY" />
            </Typography>
            <TextField
              multiline
              rows={14}
              name="body"
              inputRef={bodyRef}
              className={styles.input}
              onFocus={() => setCursorTarget('body')}
              value={formik.values.body}
              onChange={formik.handleChange}
              error={formik.touched.body && Boolean(formik.errors.body)}
              helperText={formik.touched.body && formik.errors.body}
            />
          </FormControl>
          <div className={styles.counter}>{formik.values.body.length}/5000</div>
        </div>
      </div>

      {/* RIGHT */}

      <div className={styles.sidebar}>
        <div className={styles.card}>
          <Typography as="h3" className={styles.heading}>
            Available Variables
          </Typography>

          {AVAILABLE_VARIABLES.map((item) => (
            <Button
              fullWidth
              variant="outlined"
              key={item.key}
              sx={{ marginBottom: '12px', justifyContent: 'space-between' }}
              onClick={() => insertVariable(`{{${item.key}}}`)}>
              <span>{item.label}</span>

              <code>{`{{${item.key}}}`}</code>
            </Button>
          ))}
        </div>

        <Button variant="outlined" onClick={() => setPreview(true)}>
          Preview
        </Button>
        {/* <TemplatePreview template={template} /> */}
      </div>
      <MuiModal open={preview} close={() => setPreview(false)} title={'Preview'}>
        <TemplatePreview template={template} />
      </MuiModal>
    </div>
  );
}

function TemplatePreview({ template }) {
  const previewData = {
    UserName: 'Jane Smith',
    advisorName: 'John Doe',
    caseId: '10001',
    portalLink:
      '<a href="https://easyfin24.de/portal/123" className="primary_btn" style="background:#1a83cb;padding:5px 16px;color:#fff;border-radius:5px;font-size:15px;font-wight:500;">Upload document</a>',
    propertyAddress: 'Wingertsau 15',
    documentList: `
    <ul>
    <li>Bauplan, Grundriss </li>
    <li>Energieausweis </li>
    <li>Notarieller Immobilien-Kaufvertrag </li>
    <li>Finanzierungsvorschlag </li>
    </ul>
    `
  };

  const compile = (text = '') =>
    text.replace(/\{\{(.*?)\}\}/g, (_, key) => previewData[key.trim()] || `[${key}]`);

  return (
    <div className={styles.card}>
      <div className={styles.previewSubject}>{compile(template.subject)}</div>

      <div
        className={styles.previewBody}
        dangerouslySetInnerHTML={{
          __html: compile(template.body)
        }}
      />
    </div>
  );
}
