import { readFileSync } from 'node:fs';

// Os cabeçalhos de produção ficam em vercel.json. O `vite preview` (testes e Lighthouse) serve os
// mesmos, com uma exceção: `upgrade-insecure-requests` sai da CSP local. O preview roda em
// http://localhost, e o WebKit (Safari) aplica a diretiva até em localhost, trocando cada pedido por
// https e falhando no handshake TLS. Em produção o site já é HTTPS, e o verify.sh confere a CSP
// completa em vercel.json. O servidor de desenvolvimento fica sem esses cabeçalhos, porque o HMR do
// Vite precisa de websocket e scripts próprios.
export function cabecalhosDoPreview() {
  const { headers } = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
  const geral = headers.find((regra) => regra.source === '/(.*)');
  return Object.fromEntries(
    (geral?.headers ?? []).map(({ key, value }) => [
      key,
      key === 'Content-Security-Policy'
        ? value
            .split(';')
            .map((d) => d.trim())
            .filter((d) => d && d !== 'upgrade-insecure-requests')
            .join('; ')
        : value,
    ]),
  );
}
