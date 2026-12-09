import { QRCodeSVG } from 'qrcode.react';

export default function GameQRCode({ pin, size = 168 }) {
  const joinUrl = `${window.location.origin}/join/${pin}`;

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-card border border-[#d9cfbe] bg-[#fbf7ee] p-3">
      <QRCodeSVG value={joinUrl} size={size} level="M" includeMargin={false} fgColor="#1c1915" />
      <p className="font-mono text-[11px] text-[#756b5e]">Scan to join #{pin}</p>
    </div>
  );
}
