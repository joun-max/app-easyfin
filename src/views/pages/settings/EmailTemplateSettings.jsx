'use client';

import { useState } from 'react';
import styles from '@/styles/components/EmailTemplateBuilderl.module.css'

const AVAILABLE_VARIABLES = [
  {
    key: 'customerName',
    label: 'Customer Name'
  },
  {
    key: 'advisorName',
    label: 'Advisor Name'
  },
  {
    key: 'portalLink',
    label: 'Portal Link'
  },
  {
    key: 'caseId',
    label: 'Case ID'
  },
  {
    key: 'documentList',
    label: 'Document List'
  },
  {
    key: 'propertyAddress',
    label: 'Property Address'
  }
];

export default function EmailTemplateSettings() {
  const [template, setTemplate] = useState({
    name: '',
    subject: '',
    body: ''
  });

  const [cursorTarget, setCursorTarget] = useState('body');

  const insertVariable = (key) => {
    const variable = `{{${key}}}`;

    setTemplate((prev) => ({
      ...prev,
      [cursorTarget]: prev[cursorTarget] + variable
    }));
  };

  return (
    <div className={styles.container}>
      {/* LEFT */}

      <div className={styles.editor}>
        <div className={styles.card}>
          <label className={styles.label}>Template Name</label>

          <input
            className={styles.input}
            value={template.name}
            onChange={(e) =>
              setTemplate({
                ...template,
                name: e.target.value
              })
            }
          />
        </div>

        <div className={styles.card}>
          <label className={styles.label}>Subject</label>

          <input
            className={styles.input}
            value={template.subject}
            onFocus={() => setCursorTarget('subject')}
            onChange={(e) =>
              setTemplate({
                ...template,
                subject: e.target.value
              })
            }
          />
        </div>

        <div className={styles.card}>
          <label className={styles.label}>Email Body</label>

          <textarea
            rows={14}
            className={styles.textarea}
            value={template.body}
            onFocus={() => setCursorTarget('body')}
            onChange={(e) =>
              setTemplate({
                ...template,
                body: e.target.value
              })
            }
          />

          <div className={styles.counter}>{template.body.length}/5000</div>
        </div>
      </div>

      {/* RIGHT */}

      <div className={styles.sidebar}>
        <div className={styles.card}>
          <h3 className={styles.heading}>Available Variables</h3>

          {AVAILABLE_VARIABLES.map((item) => (
            <button
              key={item.key}
              className={styles.variable}
              onClick={() => insertVariable(item.key)}>
              <span>{item.label}</span>

              <code>{`{{${item.key}}}`}</code>
            </button>
          ))}
        </div>

        {/* <TemplatePreview template={template} /> */}
      </div>
    </div>
  );
}

function TemplatePreview({ template }) {
  const previewData = {
    customerName: 'Jane Smith',
    advisorName: 'John Doe',
    caseId: 'EF-10001',
    portalLink: 'https://easyfin24.de/portal/123',
    propertyAddress: 'Wingertsau 15',
    documentList: 'Passport, Salary Slip'
  };

  const compile = (text = '') =>
    text.replace(/\{\{(.*?)\}\}/g, (_, key) => previewData[key.trim()] || `[${key}]`);

  return (
    <div className={styles.card}>
      <h3 className={styles.heading}>Live Preview</h3>

      <div className={styles.previewSubject}>{compile(template.subject)}</div>

      <pre className={styles.previewBody}>{compile(template.body)}</pre>
    </div>
  );
}
