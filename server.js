const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Store alerts (in-memory for demo)
const alerts = [];

app.post('/api/alerts', (req, res) => {
  const { restaurantId, restaurantName, date, timePref, email, phone } = req.body;

  if (!restaurantId || !date || (!email && !phone)) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const alert = {
    id: Date.now().toString(),
    restaurantId,
    restaurantName,
    date,
    timePref,
    email: email || null,
    phone: phone || null,
    status: 'active',
    createdAt: new Date().toISOString()
  };

  alerts.push(alert);
  res.json({ success: true, alert });
});

app.get('/api/alerts', (req, res) => {
  res.json(alerts.filter(a => a.status === 'active'));
});

app.delete('/api/alerts/:id', (req, res) => {
  const idx = alerts.findIndex(a => a.id === req.params.id);
  if (idx !== -1) {
    alerts[idx].status = 'cancelled';
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Alert not found' });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Philly Table Sniper running at http://localhost:${PORT}`);
});
