import React from 'react';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-[480px]' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 bg-[rgba(2,4,10,0.65)] backdrop-blur-sm flex items-center justify-center z-[100] p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`glass glass-panel w-full ${maxWidth} max-h-[86vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg">{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
