import configs from '@/configs/config';
import styles from '@/styles/components/ParticipantSummaryCard.module.css';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import { useState } from 'react';

export default function ParticipantSummaryCard({ participant, appId, activeOffer }) {
  const [copied, setCopied] = useState(false);
  const portalUrl = `${configs.publicURL}/portal/${
    participant?.uniqueId || appId
  }${activeOffer ? `?offerId=${activeOffer}` : ''}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(portalUrl);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 4000);
    } catch (error) {
      console.error('Failed to copy link', error);
    }
  };
  return (
    <div className={styles.card}>
      <span className={styles.avatarIcon}>{participant?.icon}</span>

      <div className={styles.content}>
        <div className={styles.name}>{participant?.name}</div>

        <div className={styles.meta}>
          {participant?.role && companyUserEnum[participant?.role]} - {participant?.email}
        </div>

        <div className={styles.portalLink}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" className={styles.linkIcon}>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <a href={portalUrl} target="_blank" rel="noopener noreferrer">
            {portalUrl}
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className={styles.copyButton}
            title="Copy link">
            {copied ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15px"
                height="15px"
                viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <g fill="none" fill-rule="evenodd">
                  <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                  <path
                    fill="currentColor"
                    d="M21.546 5.111a1.5 1.5 0 0 1 0 2.121L10.303 18.475a1.6 1.6 0 0 1-2.263 0L2.454 12.89a1.5 1.5 0 1 1 2.121-2.121l4.596 4.596L19.424 5.111a1.5 1.5 0 0 1 2.122 0"
                  />
                </g>
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15px"
                height="15px"
                viewBox="0 0 24 24">
                <path d="M0 0h24v24H0z" fill="none" />
                <g
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2">
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </g>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
