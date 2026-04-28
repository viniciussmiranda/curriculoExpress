const pool = require('./connection');

async function createTables() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ─── PESSOAS (entidade principal) ───────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS pessoas (
        id         SERIAL PRIMARY KEY,
        nome       VARCHAR(150) NOT NULL,
        email      VARCHAR(150) UNIQUE NOT NULL,
        telefone   VARCHAR(30),
        linkedin   VARCHAR(200),
        github     VARCHAR(200),
        portfolio  VARCHAR(200),
        resumo     TEXT,
        foto_url   VARCHAR(300),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── EXPERIÊNCIAS ────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS experiencias (
        id          SERIAL PRIMARY KEY,
        pessoa_id   INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        empresa     VARCHAR(150) NOT NULL,
        cargo       VARCHAR(150) NOT NULL,
        descricao   TEXT,
        data_inicio DATE NOT NULL,
        data_fim    DATE,
        atual       BOOLEAN DEFAULT FALSE,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── FORMAÇÕES ──────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS formacoes (
        id          SERIAL PRIMARY KEY,
        pessoa_id   INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        instituicao VARCHAR(150) NOT NULL,
        curso       VARCHAR(150) NOT NULL,
        grau        VARCHAR(80),
        data_inicio DATE NOT NULL,
        data_fim    DATE,
        atual       BOOLEAN DEFAULT FALSE,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── HABILIDADES ────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS habilidades (
        id         SERIAL PRIMARY KEY,
        pessoa_id  INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        nome       VARCHAR(100) NOT NULL,
        nivel      VARCHAR(50) CHECK (nivel IN ('Básico','Intermediário','Avançado','Especialista')),
        categoria  VARCHAR(80),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── PROJETOS ───────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS projetos (
        id          SERIAL PRIMARY KEY,
        pessoa_id   INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        nome        VARCHAR(150) NOT NULL,
        descricao   TEXT,
        url         VARCHAR(200),
        repositorio VARCHAR(200),
        data_inicio DATE,
        data_fim    DATE,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── CERTIFICADOS ───────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS certificados (
        id           SERIAL PRIMARY KEY,
        pessoa_id    INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        nome         VARCHAR(200) NOT NULL,
        emissor      VARCHAR(150),
        data_emissao DATE,
        url          VARCHAR(300),
        created_at   TIMESTAMP DEFAULT NOW(),
        updated_at   TIMESTAMP DEFAULT NOW()
      );
    `);

    // ─── IDIOMAS ────────────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS idiomas (
        id        SERIAL PRIMARY KEY,
        pessoa_id INT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
        idioma    VARCHAR(80) NOT NULL,
        nivel     VARCHAR(80) CHECK (nivel IN ('Básico','Intermediário','Avançado','Fluente','Nativo')),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query('COMMIT');
    console.log('✅ Tabelas criadas com sucesso!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erro ao criar tabelas:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = createTables;