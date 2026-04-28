const pool = require('./connection');
const createTables = require('./migrate');

async function seed() {
  await createTables();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Limpa dados antigos (ordem inversa das FKs)
    await client.query('DELETE FROM idiomas');
    await client.query('DELETE FROM certificados');
    await client.query('DELETE FROM projetos');
    await client.query('DELETE FROM habilidades');
    await client.query('DELETE FROM formacoes');
    await client.query('DELETE FROM experiencias');
    await client.query('DELETE FROM pessoas');
    await client.query('ALTER SEQUENCE pessoas_id_seq RESTART WITH 1');

    // ════════════════════════════════════════════════════════════════
    //  PESSOA 1 – Ana Souza
    // ════════════════════════════════════════════════════════════════
    const { rows: [ana] } = await client.query(`
      INSERT INTO pessoas (nome, email, telefone, linkedin, github, portfolio, resumo)
      VALUES (
        'Ana Souza',
        'ana.souza@email.com',
        '+55 81 91234-5678',
        'linkedin.com/in/anasouza',
        'github.com/anasouza',
        'anasouza.dev',
        'Desenvolvedora Full Stack com 4 anos de experiência em aplicações web modernas, apaixonada por UX e código limpo.'
      ) RETURNING id;
    `);
    const anaId = ana.id;

    // Experiências – Ana
    await client.query(`
      INSERT INTO experiencias (pessoa_id, empresa, cargo, descricao, data_inicio, data_fim, atual) VALUES
      ($1, 'Tech Solutions', 'Desenvolvedora Full Stack', 'Desenvolvimento de APIs REST com Node.js e front-end em React. Integração com serviços AWS.', '2022-03-01', NULL, TRUE),
      ($1, 'StartupXYZ', 'Desenvolvedora Front-end', 'Criação de interfaces responsivas com Vue.js, consumo de APIs e testes unitários com Jest.', '2020-06-01', '2022-02-28', FALSE);
    `, [anaId]);

    // Formações – Ana
    await client.query(`
      INSERT INTO formacoes (pessoa_id, instituicao, curso, grau, data_inicio, data_fim, atual) VALUES
      ($1, 'UFPE', 'Ciência da Computação', 'Bacharelado', '2017-03-01', '2021-12-31', FALSE),
      ($1, 'Rocketseat', 'Ignite Full Stack', 'Bootcamp', '2021-01-01', '2021-06-30', FALSE);
    `, [anaId]);

    // Habilidades – Ana
    await client.query(`
      INSERT INTO habilidades (pessoa_id, nome, nivel, categoria) VALUES
      ($1, 'JavaScript', 'Avançado', 'Linguagem'),
      ($1, 'TypeScript', 'Avançado', 'Linguagem'),
      ($1, 'React', 'Avançado', 'Front-end'),
      ($1, 'Node.js', 'Avançado', 'Back-end'),
      ($1, 'PostgreSQL', 'Intermediário', 'Banco de Dados'),
      ($1, 'Docker', 'Intermediário', 'DevOps');
    `, [anaId]);

    // Projetos – Ana
    await client.query(`
      INSERT INTO projetos (pessoa_id, nome, descricao, url, repositorio, data_inicio, data_fim) VALUES
      ($1, 'FinanceApp', 'App de controle financeiro com React + Node.js + PostgreSQL.', 'https://financeapp.vercel.app', 'github.com/anasouza/financeapp', '2023-01-01', '2023-06-30'),
      ($1, 'Portfolio Pessoal', 'Site de portfólio responsivo com animações em CSS.', 'https://anasouza.dev', 'github.com/anasouza/portfolio', '2022-07-01', '2022-08-15');
    `, [anaId]);

    // Certificados – Ana
    await client.query(`
      INSERT INTO certificados (pessoa_id, nome, emissor, data_emissao, url) VALUES
      ($1, 'AWS Cloud Practitioner', 'Amazon Web Services', '2023-04-10', 'https://aws.amazon.com/cert/ana'),
      ($1, 'Node.js (Intermediário)', 'HackerRank', '2022-01-15', 'https://hackerrank.com/cert/ana');
    `, [anaId]);

    // Idiomas – Ana
    await client.query(`
      INSERT INTO idiomas (pessoa_id, idioma, nivel) VALUES
      ($1, 'Português', 'Nativo'),
      ($1, 'Inglês', 'Avançado'),
      ($1, 'Espanhol', 'Intermediário');
    `, [anaId]);

    // ════════════════════════════════════════════════════════════════
    //  PESSOA 2 – Carlos Mendes
    // ════════════════════════════════════════════════════════════════
    const { rows: [carlos] } = await client.query(`
      INSERT INTO pessoas (nome, email, telefone, linkedin, github, portfolio, resumo)
      VALUES (
        'Carlos Mendes',
        'carlos.mendes@email.com',
        '+55 81 99876-5432',
        'linkedin.com/in/carlosmendes',
        'github.com/carlosmendes',
        'carlosmendes.dev',
        'Engenheiro de Software com foco em back-end e arquitetura de microsserviços. 6 anos de experiência com sistemas escaláveis.'
      ) RETURNING id;
    `);
    const carlosId = carlos.id;

    // Experiências – Carlos
    await client.query(`
      INSERT INTO experiencias (pessoa_id, empresa, cargo, descricao, data_inicio, data_fim, atual) VALUES
      ($1, 'Globo', 'Engenheiro de Software Sênior', 'Arquitetura de microsserviços com Kafka, Kubernetes e Go. Responsável por sistemas de streaming de alta disponibilidade.', '2021-01-01', NULL, TRUE),
      ($1, 'CESAR', 'Desenvolvedor Back-end', 'APIs REST e GraphQL com Node.js para projetos de inovação com parceiros nacionais e internacionais.', '2018-07-01', '2020-12-31', FALSE),
      ($1, 'Accenture', 'Analista de Sistemas', 'Manutenção e evolução de sistemas legados em Java + Spring Boot.', '2017-02-01', '2018-06-30', FALSE);
    `, [carlosId]);

    // Formações – Carlos
    await client.query(`
      INSERT INTO formacoes (pessoa_id, instituicao, curso, grau, data_inicio, data_fim, atual) VALUES
      ($1, 'UNICAP', 'Sistemas de Informação', 'Bacharelado', '2013-03-01', '2017-12-31', FALSE),
      ($1, 'Alura', 'Formação Kubernetes e Docker', 'Especialização', '2020-01-01', '2020-06-30', FALSE);
    `, [carlosId]);

    // Habilidades – Carlos
    await client.query(`
      INSERT INTO habilidades (pessoa_id, nome, nivel, categoria) VALUES
      ($1, 'Go', 'Avançado', 'Linguagem'),
      ($1, 'Java', 'Avançado', 'Linguagem'),
      ($1, 'Node.js', 'Avançado', 'Back-end'),
      ($1, 'Kubernetes', 'Avançado', 'DevOps'),
      ($1, 'Apache Kafka', 'Avançado', 'Mensageria'),
      ($1, 'PostgreSQL', 'Especialista', 'Banco de Dados'),
      ($1, 'MongoDB', 'Intermediário', 'Banco de Dados'),
      ($1, 'React', 'Básico', 'Front-end');
    `, [carlosId]);

    // Projetos – Carlos
    await client.query(`
      INSERT INTO projetos (pessoa_id, nome, descricao, url, repositorio, data_inicio, data_fim) VALUES
      ($1, 'MicroShop', 'E-commerce baseado em microsserviços com Go, Kafka e Kubernetes.', NULL, 'github.com/carlosmendes/microshop', '2022-05-01', '2023-01-31'),
      ($1, 'LogTracker', 'Sistema de rastreamento de logs distribuídos com ELK Stack.', NULL, 'github.com/carlosmendes/logtracker', '2021-09-01', '2022-01-30');
    `, [carlosId]);

    // Certificados – Carlos
    await client.query(`
      INSERT INTO certificados (pessoa_id, nome, emissor, data_emissao, url) VALUES
      ($1, 'Certified Kubernetes Administrator (CKA)', 'CNCF', '2022-03-20', 'https://cncf.io/cert/carlos'),
      ($1, 'Java SE 11 Developer', 'Oracle', '2019-11-05', 'https://oracle.com/cert/carlos'),
      ($1, 'Google Cloud Associate', 'Google', '2023-07-01', 'https://cloud.google.com/cert/carlos');
    `, [carlosId]);

    // Idiomas – Carlos
    await client.query(`
      INSERT INTO idiomas (pessoa_id, idioma, nivel) VALUES
      ($1, 'Português', 'Nativo'),
      ($1, 'Inglês', 'Fluente');
    `, [carlosId]);

    await client.query('COMMIT');
    console.log('✅ Seed concluído! 2 currículos cadastrados (Ana Souza e Carlos Mendes).');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erro no seed:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();