import { useEffect, useRef, useState } from 'react';
import { Btn, Sheet } from '../app/ui';
import { buzz } from '../app/format';
import { codeFrom } from '../app/pairing';
import { T } from '../app/lang';

const MAX = 720; // longest side of the picture that is searched, enough for a code and fast on old tablets

function reason(e) {
  if (e?.name === 'NotAllowedError') return T('ما في إذن للكاميرا. اسمح فيها من إعدادات الجهاز، أو اكتب الرمز بإيدك.');
  if (e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError') return T('ما لقينا كاميرا على هالجهاز. اكتب الرمز بإيدك.');
  return T('الكاميرا ما اشتغلت. جرّب مرة ثانية، أو اكتب الرمز بإيدك.');
}

// The picture is read on the device itself and never leaves it.
export default function Scanner({ onCode, onClose }) {
  const video = useRef(null);
  const found = useRef(onCode);
  const [error, setError] = useState('');
  const [other, setOther] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => { found.current = onCode; });

  useEffect(() => {
    let alive = true;
    let stream = null;
    let timer = 0;
    const stop = () => {
      alive = false;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    const fail = (e) => {
      if (!alive) return;
      stop();
      setError(reason(e));
    };
    (async () => {
      const [{ default: jsQR }, s] = await Promise.all([
        import('jsqr'),
        navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } }).then((v) => {
          stream = v;
          if (!alive) v.getTracks().forEach((t) => t.stop());
          return v;
        })
      ]);
      if (!alive) return;
      s.getVideoTracks()[0].addEventListener('ended', () => fail());
      const v = video.current;
      v.srcObject = s;
      await v.play();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const look = () => {
        if (!alive) return;
        if (v.videoWidth && v.readyState >= 2) {
          const k = Math.min(1, MAX / Math.max(v.videoWidth, v.videoHeight));
          canvas.width = Math.round(v.videoWidth * k);
          canvas.height = Math.round(v.videoHeight * k);
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' });
          const code = hit && codeFrom(hit.data);
          if (code) {
            stop();
            buzz(30);
            found.current(code);
            return;
          }
          if (hit?.data) setOther(true);
        }
        timer = setTimeout(look, 140);
      };
      look();
    })().catch(fail);
    return stop;
  }, [round]);

  return (
    <Sheet title={T('امسح الرمز')} onClose={onClose} foot={<Btn onClick={onClose}>{T('اكتب الرمز بإيدك')}</Btn>}>
      {error ? (
        <div className="gk-empty bad"><p role="alert">{error}</p><Btn onClick={() => { setError(''); setOther(false); setRound((n) => n + 1); }}>{T('جرّب مرة ثانية')}</Btn></div>
      ) : (
        <>
          <div className="gk-scan"><video ref={video} muted playsInline autoPlay /><i aria-hidden /></div>
          <p className="gk-p" role="status" style={{ textAlign: 'center' }}>{other ? T('هاد رمز ثاني. امسح الرمز اللي بلوحة الإدارة.') : T('وجّه الكاميرا على الرمز اللي بلوحة الإدارة.')}</p>
        </>
      )}
    </Sheet>
  );
}
