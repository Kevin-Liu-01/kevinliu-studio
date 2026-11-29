// The text files every route handler serves, with their types (vercel.json repeats the types for the .txt files).
export const text = (body: string | Uint8Array<ArrayBuffer>, type: string) => new Response(body, { headers: { 'Content-Type': type } });
export const MD = 'text/markdown; charset=utf-8';
export const PLAIN = 'text/plain; charset=utf-8';
export const JS = 'text/javascript; charset=utf-8';
export const XML = 'application/xml; charset=utf-8';
