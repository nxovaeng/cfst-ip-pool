export default function handler(req, res) {
  res.status(200).setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ ok: true, service: 'cfst-ip-pool', time: new Date().toISOString() }));
}
