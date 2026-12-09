import { QRCodeSVG } from 'qrcode.react';

export default function GameQRCode({ pin, size = 168 }) {
  const joinUrl = `${window.location.origin}/join/${pin}`;

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-card border border-ink-line bg-cream p-3">
      <QRCodeSVG value={joinUrl} size={size} level="M" includeMargin={false} fgColor="#1c1915" />
      <p className="font-mono text-[11px] text-ink-muted">Scan to join #{pin}</p>
    </div>
  );
}
