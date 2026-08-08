import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

app.post('/api/telemetry', (req, res) => {
    console.log('📡 Telemetria GROWUP recebida:', req.body);
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`🚀 GROWUP Cloud Backend Mock rodando na porta ${PORT}`);
});
