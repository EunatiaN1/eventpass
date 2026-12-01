import { QRCodeSVG } from "qrcode.react";

function resolvePixelSize(size) {
  if (!size) return 148;
  if (size <= 9) return 112;
  if (size <= 13) return 196;
  if (size <= 20) return size * 14;
  return size;
}

export function QrCodeMatrix({ value, size = 11 }) {
  const pixelSize = resolvePixelSize(size);
  const encodedValue = value || "eventpass";

  return (
    <div
      className="inline-flex flex-col items-center justify-center rounded-2xl bg-white p-3 shadow-lg"
      aria-label="Digital Ticket QR Credential"
    >
      <QRCodeSVG
        value={encodedValue}
        size={pixelSize}
        level="M"
        bgColor="#FFFFFF"
        fgColor="#0A0A0A"
        includeMargin={false}
      />
    </div>
  );
}
