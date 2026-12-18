import React, { useMemo } from 'react';
import { Copy, QrCode, X } from 'lucide-react';

// Generates a deterministic 15x15 visual demo QR matrix from a string seed
function buildDemoQrMatrix(seed) {
  const size = 15;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const grid = [];
  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      // Corner finder patterns
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= size - 4 ? r - (size - 4) : r;
        const lc = c >= size - 4 ? c - (size - 4) : c;
        const border = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2);
        row.push(border);
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        row.push((hash >>> 0) % 2 === 0);
      }
    }
    grid.push(row);
  }
  return grid;
}

export default function QrCodeModal({ passenger, onClose }) {
  const demoUrl = passenger
    ? `https://aeronexus.demo/checkin?pax=${encodeURIComponent(passenger.id)}&flt=${encodeURIComponent(passenger.flightNumber)}`
    : '';
  const matrix = useMemo(() => buildDemoQrMatrix(demoUrl || 'AERONEXUS'), [demoUrl]);

  if (!passenger) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(demoUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="aero-card max-w-md w-full p-6 space-y-4 border-cyan-500/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
            <QrCode className="w-5 h-5" />
            Demo Digital Check-In Pass (Synthetic)
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white p-4 rounded-xl w-48 h-48 mx-auto flex items-center justify-center shadow-inner">
          <svg viewBox="0 0 15 15" className="w-full h-full">
            <rect width="15" height="15" fill="#ffffff" />
            {matrix.map((row, r) =>
              row.map((cell, c) =>
                cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#060d1f" /> : null
              )
            )}
          </svg>
        </div>

        <div className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-xs space-y-1">
          <p className="text-white font-semibold">{passenger.name}</p>
          <p className="text-slate-400 font-mono">
            {passenger.id} · Flight {passenger.flightNumber} · Seat {passenger.seat}
          </p>
          <p className="text-cyan-300 break-all font-mono text-[11px] pt-1">{demoUrl}</p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-amber-300">Demo QR link only — non-operational.</span>
          <button onClick={handleCopy} className="aero-btn-secondary text-xs py-1.5">
            <Copy className="w-3.5 h-3.5" />
            Copy Demo Link
          </button>
        </div>
      </div>
    </div>
  );
}
