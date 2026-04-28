require('dotenv').config();
const express = require('express');
const cors = require('cors');
const createTables = require('./db/migrate');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API de currículo está funcionando!',
    endpoints: {
      pessoas:      'GET/POST /api/pessoas',
      curriculo:    'GET /api/pessoas/:id  (currículo completo)',
      experiencias: '/api/pessoas/:pessoaId/experiencias',
      formacoes:    '/api/pessoas/:pessoaId/formacoes',
      habilidades:  '/api/pessoas/:pessoaId/habilidades',
      projetos:     '/api/pessoas/:pessoaId/projetos',
      certificados: '/api/pessoas/:pessoaId/certificados',
      idiomas:      '/api/pessoas/:pessoaId/idiomas',
    },
  });
});

app.use('/api', routes);

// Handler 404
app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada' }));

// Inicializa tabelas e sobe o servidor
createTables()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Falha ao iniciar:', err.message);
    process.exit(1);
  });