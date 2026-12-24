// One QR code does both steps: the iPad's own camera opens the page to install the app,
// the scanner inside the app reads the device code from the end of the same address.
export const pairingLink = (code) => `${window.location.origin}/tablet.html#${code}`;

export const codeFrom = (text) => /(?:^|\/tablet(?:\.html)?#)([A-HJ-NP-Z2-9]{8})$/.exec(String(text).trim())?.[1] || '';
