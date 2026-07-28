import React from 'react';

export default function BlobField() {
  return (
    <div className="blob-field">
      <div
        className="blob animate-blob1"
        style={{
          width: 480,
          height: 480,
          top: -120,
          left: -100,
          background: 'radial-gradient(circle at 30% 30%, #4fd8ff, transparent 70%)',
        }}
      />
      <div
        className="blob animate-blob2"
        style={{
          width: 560,
          height: 560,
          top: '20%',
          right: -180,
          background: 'radial-gradient(circle at 60% 40%, #9b7cff, transparent 70%)',
        }}
      />
      <div
        className="blob animate-blob3"
        style={{
          width: 420,
          height: 420,
          bottom: -140,
          left: '30%',
          background: 'radial-gradient(circle at 50% 50%, #ff7ce0, transparent 70%)',
        }}
      />
    </div>
  );
}
