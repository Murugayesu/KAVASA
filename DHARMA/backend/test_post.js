fetch('http://localhost:5003/api/report-case', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ userId: 'U123', targetUrl: 'test.com' })
}).then(r => r.json()).then(console.log).catch(console.error);
