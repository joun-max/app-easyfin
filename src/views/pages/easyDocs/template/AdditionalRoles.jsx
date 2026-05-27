'use client';

import { useState } from 'react';

import styles from '@/styles/components/AdditionalRoles.module.css';

const colors = [
  '#006B6E',
  '#1565C0',
  '#2E7D32',
  '#7B1FA2',
  '#E65100',
  '#C62828',
  '#5C6BC0',
  '#00838F',
  '#558B2F',
  '#6D4C41'
];

function ColorPicker({ selected, onSelect }) {
  return (
    <div className={styles.colorList}>
      {colors.map((color) => (
        <button
          key={color}
          onClick={() => onSelect(color)}
          className={`${styles.colorBtn} ${selected === color ? styles.colorBtnActive : ''}`}
          style={{
            background: color
          }}
        />
      ))}
    </div>
  );
}

function FormField({ label, placeholder, ...props }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>

      <input placeholder={placeholder} className={styles.input} {...props} />
    </div>
  );
}

export default function AdditionalRoles() {
  const [selectedColor, setSelectedColor] = useState('#006B6E');
  const [roles, setRoles] = useState(null);
  const [showRoleForm, setShowRoleForm] = useState(false);

  return (
    <div className={styles.modal}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>👥</div>

          <div>
            <div className={styles.title}>Sonstige Beteiligte</div>

            <div className={styles.subtitle}>
              Personen verwalten · erscheinen in Kommentar-Sichtbarkeit
            </div>
          </div>
        </div>

        <button className={styles.closeBtn}>✕</button>
      </div>

      {!showRoleForm && <EmptyParticipantsState />}

      {/* Body */}
      {showRoleForm && (
        <div className={styles.body}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Neuen Beteiligten hinzufügen</div>

            <div className={styles.avatarSection}>
              <div
                className={styles.avatar}
                style={{
                  background: selectedColor
                }}>
                ?
              </div>

              <ColorPicker selected={selectedColor} onSelect={setSelectedColor} />
            </div>

            {/* Form */}
            <div className={styles.grid}>
              <div className={styles.fullWidth}>
                <FormField label="Name *" placeholder="Max Mustermann" />
              </div>

              <FormField label="Funktion / Rolle" placeholder="z.B. Gutachter" />

              <FormField label="E-Mail" placeholder="kontakt@buero.de" />

              <FormField label="Telefon" placeholder="+49 621 …" />

              <FormField label="Kürzel (3 Zeichen)" placeholder="MM" maxLength={3} />
            </div>

            {/* Card Footer */}
            <div className={styles.actions}>
              <button className={styles.secondaryBtn}>Abbrechen</button>

              <button disabled className={styles.primaryBtn}>
                Hinzufügen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className={styles.footer}>
        <button className={styles.addBtn}>
          <span>＋</span>
          Beteiligten hinzufügen
        </button>

        <div className={styles.footerActions}>
          <button className={styles.secondaryBtn}>Abbrechen</button>

          <button className={styles.primaryBtn}>Speichern</button>
        </div>
      </div>
    </div>
  );
}

function EmptyParticipantsState() {
  return (
    <div className={styles.container}>
      <div className={styles.emptyState}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className={styles.icon}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />

          <circle cx="9" cy="7" r="4" />

          <path d="M23 21v-2a4 4 0 00-3-3.87" />

          <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>

        <div className={styles.title}>Noch keine Beteiligten angelegt</div>

        <div className={styles.subtitle}>Füge Personen hinzu, die Kommentare sehen sollen</div>
      </div>
    </div>
  );
}
