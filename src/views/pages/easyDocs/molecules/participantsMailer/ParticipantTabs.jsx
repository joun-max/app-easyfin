import styles from '@/styles/components/ParticipantTabs.module.css';

export default function ParticipantTabs({ tabs, activeTab, onChange }) {
  return (
    <div className={styles.tabs}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab)}
          className={`${styles.tab} ${activeTab?.id === tab.id ? styles.active : ''}`}>
          <span>{tab.icon}</span>

          {tab.name}

          <span className={styles.count}>
            {tab.selected}/{tab.total}
          </span>
        </button>
      ))}
    </div>
  );
}
