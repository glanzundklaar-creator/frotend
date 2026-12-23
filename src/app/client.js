import { api } from '../services/api';
import { T, fromServer } from './lang';

export class ApiError extends Error {
  constructor(message, status = 0, code = '') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function deviceKind() {
  const ua = navigator.userAgent;
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ipad';
  if (/iPhone|Android.*Mobile/.test(ua)) return 'phone';
  return /Android/.test(ua) ? 'tablet' : 'laptop';
}

// One client for the tablet and one for the admin. They only differ in where the token comes from.
export function makeClient(getToken, onLost) {
  async function call(method, path, body, raw) {
    const token = getToken();
    let res;
    for (let tries = 0; ; tries++) {
      try {
        res = await fetch(api.baseUrl + path, {
          method,
          cache: 'no-store',
          headers: {
            ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'X-GK-Device': deviceKind()
          },
          body: body === undefined ? undefined : JSON.stringify(body)
        });
      } catch {
        throw new ApiError(T('ما في اتصال بالسيرفر. تأكد من الإنترنت وجرّب مرة ثانية.'), 0, 'offline');
      }
      // The server answers "starting" for a moment after a restart. Nothing was stored yet, so repeating is safe.
      if (res.status !== 503 || tries >= 5) break;
      const info = await res.clone().json().catch(() => ({}));
      if (info.code !== 'starting') break;
      await wait(2500);
    }
    if (!res.ok) {
      const info = await res.json().catch(() => ({}));
      if (res.status === 401 && token && getToken() === token) onLost?.();
      const text = res.status === 429 ? T('محاولات كثيرة. استنى شوي وجرّب.') : res.status === 401 && token ? T('انتهت الجلسة. ادخل مرة ثانية.') : fromServer(info.error);
      throw new ApiError(text || T('صار خطأ بالسيرفر. جرّب مرة ثانية.'), res.status, info.code);
    }
    return raw ? res.blob() : res.json();
  }
  return {
    call,
    get: (p) => call('GET', p),
    post: (p, b = {}) => call('POST', p, b),
    put: (p, b) => call('PUT', p, b),
    del: (p) => call('DELETE', p),
    file: (p) => call('GET', p, undefined, true)
  };
}
