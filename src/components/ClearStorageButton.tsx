import React from 'react';

export default function ClearStorageButton() {
  const wipe = () => {
    if (confirm('This will erase all saved keys, routing stats and chat logs. Continue?')) {
      localStorage.clear();
      location.reload();
    }
  };

  return (
    <button
      onClick={wipe}
      style={{
        marginTop: 12,
        width: '100%',
        padding: 8,
        border: '1px solid #c33',
        borderRadius: 4,
        background: '#fdd',
        color: '#900',
        cursor: 'pointer'
      }}
      title="Clear all cached data"
    >
      Clear Local Storage
    </button>
  );
}
