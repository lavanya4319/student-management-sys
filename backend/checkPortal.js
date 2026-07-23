const axios = require('axios');
(async () => {
  try {
    const login = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'student@gmail.com',
      password: 'student123',
    });
    console.log('LOGIN', login.status, login.data);
    const token = login.data.token;
    const portal = await axios.get('http://localhost:5000/api/portal/student', {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('PORTAL', portal.status, portal.data);
  } catch (err) {
    if (err.response) {
      console.error('ERROR STATUS', err.response.status, err.response.data);
    } else {
      console.error('ERROR', err.message);
    }
    process.exit(1);
  }
})();
