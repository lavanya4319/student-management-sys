(async() => {
  const fetch = global.fetch || (await import('node-fetch')).default;
  try {
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email: 'admin@school.test', password: 'password' })
    });
    const loginJson = await loginRes.json();
    console.log('login:', loginJson.user?.email);
    const token = loginJson.token;
    const rn = 'R' + Date.now().toString().slice(-5);
    const payload = { full_name: 'New Student', roll_no: rn, roll_number: rn, class: '5A', section: 'A', year: 2026, phone: '999' + Math.floor(Math.random()*1000000), email: `stud+${rn}@example.com`, address: 'Addr', aadhaar: String(Math.floor(Math.random()*1000000000000)) };
    const res = await fetch('http://localhost:5000/api/students', {
      method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    const j = await res.json();
    console.log('create student response:', j);
  } catch (err) { console.error(err); }
})();