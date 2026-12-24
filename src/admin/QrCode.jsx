import qrcode from 'qrcode-generator';

const QUIET = 4; // white border, scanners need it

// Always dark on white, also in the dark theme, so every camera can read it.
export default function QrCode({ text, label }) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
  const size = n + QUIET * 2;
  return (
    <svg className="gk-qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={d} fill="#06080c" />
    </svg>
  );
}
