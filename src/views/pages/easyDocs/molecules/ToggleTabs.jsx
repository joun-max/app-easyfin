// ToggleTabs.jsx

import React from 'react';

const tabs = [
  {
    id: 'easyDocs',
    label: 'EasyDocs-Vorgang'
  },
  {
    id: 'archive',
    label: 'Kundenarchiv'
  }
];

export default function ToggleTabs({ activeTab = 'easyDocs', onChange }) {
  return (
    <div className="toggle-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`toggle-tabs__button ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onChange?.(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
