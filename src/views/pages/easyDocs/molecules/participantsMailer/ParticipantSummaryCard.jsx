import styles from '@/styles/components/ParticipantSummaryCard.module.css';

export default function ParticipantSummaryCard({ participant }) {
  return (
    <div className={styles.card}>
      {console.log('ParticipantSummaryCard render with participant:', participant)}
      <span className={styles.avatarIcon}>{participant?.icon}</span>

      <div className={styles.content}>
        <div className={styles.name}>{participant?.name}</div>

        <div className={styles.meta}>{participant?.role}</div>

        <div className={styles.portalLink}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" className={styles.linkIcon}>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          https://easyfin24.de/portal/${participant?.uniqueId}
        </div>
      </div>
    </div>
  );
}
