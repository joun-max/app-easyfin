'use client';

import { useEffect, useState } from 'react';

import styles from '@/styles/components/webhook.module.css';
import { CircularProgress, Typography } from '@mui/material';
import Translations from '@/layouts/components/Translations';

function WebhookCard({ hook, index, onDelete, dloading, from, sendData }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(hook.url);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const parsedUrl = new URL(hook.url);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardIdentity}>
          <div className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</div>

          <div className={styles.cardName}>{hook.name}</div>
        </div>

        {from === 'profile' ? (
          <button className={styles.deleteSend} onClick={() => sendData(hook)}>
            {dloading ? (
              <CircularProgress size={15} />
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M20.56 3.17c-.29-.2-.67-.23-.99-.08l-17 8.01a.999.999 0 0 0 .03 1.82L8 15.28V22l5.84-4.17l4.76 2.08c.13.06.26.08.4.08c.18 0 .36-.05.52-.15a.99.99 0 0 0 .48-.79l1-15c.02-.35-.14-.69-.43-.89Zm-2.47 14.34l-5.21-2.28L16 9l-7.65 4.25l-2.93-1.28l13.47-6.34l-.79 11.89Z"
                  />
                </svg>
                Senden
              </>
            )}
          </button>
        ) : (
          <button className={styles.deleteBtn} onClick={() => onDelete(hook?._id)}>
            {dloading ? (
              <CircularProgress size={15} />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                />
              </svg>
            )}
          </button>
        )}
      </div>

      <div className={styles.cardDivider} />

      <div className={styles.urlBlock}>
        <div className={styles.urlLabel}>Endpoint URL</div>

        <div className={styles.urlValue}>
          <span className={styles.urlHost}>{parsedUrl.host}</span>

          {parsedUrl.pathname}
        </div>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.methodInfo}>
          <span className={styles.methodLabel}>Method</span>

          <span
            className={`${styles.methodBadge} ${
              hook.method === 'PUT' ? styles.methodPut : styles.methodNone
            }`}>
            {hook.method}
          </span>
        </div>

        <button
          onClick={handleCopy}
          className={`${styles.copyBtn} ${copied ? styles.copyBtnSuccess : ''}`}>
          {copied ? 'copied!' : 'copy'}
        </button>
      </div>
    </div>
  );
}

export default function WebhookEndpoints({ webhooks, deleteHook, dloading, from, sendData }) {
  const [hooks, setHooks] = useState(webhooks);

  useEffect(() => {
    setHooks(webhooks);
  }, [webhooks]);

  return (
    <main className={styles.grid}>
      {hooks.map((hook, index) => (
        <WebhookCard
          key={hook.id}
          hook={hook}
          index={index}
          onDelete={() => deleteHook(hook?._id)}
          dloading={dloading[hook?._id]}
          from={from}
          sendData={sendData}
        />
      ))}
    </main>
  );
}
