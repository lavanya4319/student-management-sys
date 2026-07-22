(async() => {
  const fetch = global.fetch || (await import('node-fetch')).default;
  try {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: 'admin@school.test', password: 'password' })
    });
    const loginJson = await loginRes.json();
    console.log('login:', loginJson);
    const token = loginJson.token;
    const res = await fetch('http://localhost:5000/api/parents', {
      method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ full_name: 'Auto Parent', email: 'autoparent@example.com', phone: '9999999999', address: 'addr', aadhaar: '123456789012', children: ['R001'] })
    });
    const j = await res.json();
    console.log('create parent response:', j);
  } catch (err) { console.error(err); }
})();