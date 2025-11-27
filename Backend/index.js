// index.js
import 'dotenv/config'; // ensure env loads before other modules
import express from 'express';
import cors from 'cors';
import { testDB } from './utils/db.js';
import patientRoutes from './routes/patientRoutes.js';
import inboundRoutes from './routes/inboundRoutes.js';
import bodyParser from 'body-parser';

const app = express();

await testDB();

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: "Invalid JSON" });
    }
    next();
});


app.use('/api', patientRoutes);
app.use('/api', inboundRoutes);

// analytics endpoints
import * as analytics from './services/analyticsService.js';
app.get('/api/analytics/daily-intake', async (req, res) => {
  try {
    const rows = await analytics.dailyIntakeLast7Days();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server_error' });
  }
});
app.get('/api/analytics/flow-efficiency', async (req, res) => {
  try {
    const rows = await analytics.flowEfficiencyLast7Days();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server_error' });
  }
});
app.get('/api/analytics/today', async (req, res) => {
  try {
    const rows = await analytics.todaysMetrics();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server_error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
