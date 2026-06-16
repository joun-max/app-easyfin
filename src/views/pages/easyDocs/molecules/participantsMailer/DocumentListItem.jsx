import styles from '@/styles/components/DocumentListItem.module.css';

export default function DocumentListItem({
  checked,
  inactive,
  name,
  owner,
  showExtra = false,
  onChange
}) {
  return (
    <label className={`${styles.item} ${inactive ? styles.itemInactive : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} className={styles.checkbox} />

      <svg
        width="11"
        height="11"
        viewBox="0 0 24 24"
        fill="none"
        className={`${styles.icon} ${inactive ? styles.iconInactive : styles.iconActive}`}>
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>

      <span className={`${styles.name} ${!checked ? styles.nameInactive : ''}`}>{name}</span>

      {showExtra && <span className={`${styles.badge} ${styles.extraBadge}`}>+ZUSATZ</span>}

      <span className={styles.owner}>{owner}</span>
    </label>
  );
}
