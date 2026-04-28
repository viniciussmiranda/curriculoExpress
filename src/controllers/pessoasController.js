const pool = require('../db/connection');

// GET /pessoas  – lista todos com dados completos
const getAll = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM pessoas ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /pessoas/:id  – currículo completo de uma pessoa
const getById = async (req, res) => {
  const { id } = req.params;
  try {
    const pessoa = await pool.query('SELECT * FROM pessoas WHERE id = $1', [id]);
    if (!pessoa.rows.length) return res.status(404).json({ error: 'Pessoa não encontrada' });

    const [experiencias, formacoes, habilidades, projetos, certificados, idiomas] = await Promise.all([
      pool.query('SELECT * FROM experiencias   WHERE pessoa_id = $1 ORDER BY data_inicio DESC', [id]),
      pool.query('SELECT * FROM formacoes      WHERE pessoa_id = $1 ORDER BY data_inicio DESC', [id]),
      pool.query('SELECT * FROM habilidades    WHERE pessoa_id = $1 ORDER BY nome',             [id]),
      pool.query('SELECT * FROM projetos       WHERE pessoa_id = $1 ORDER BY data_inicio DESC', [id]),
      pool.query('SELECT * FROM certificados   WHERE pessoa_id = $1 ORDER BY data_emissao DESC',[id]),
      pool.query('SELECT * FROM idiomas        WHERE pessoa_id = $1 ORDER BY idioma',           [id]),
    ]);

    res.json({
      ...pessoa.rows[0],
      experiencias:  experiencias.rows,
      formacoes:     formacoes.rows,
      habilidades:   habilidades.rows,
      projetos:      projetos.rows,
      certificados:  certificados.rows,
      idiomas:       idiomas.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /pessoas
const create = async (req, res) => {
  const { nome, email, telefone, linkedin, github, portfolio, resumo, foto_url } = req.body;
  if (!nome || !email) return res.status(400).json({ error: 'nome e email são obrigatórios' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO pessoas (nome, email, telefone, linkedin, github, portfolio, resumo, foto_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [nome, email, telefone, linkedin, github, portfolio, resumo, foto_url]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /pessoas/:id
const update = async (req, res) => {
  const { id } = req.params;
  const { nome, email, telefone, linkedin, github, portfolio, resumo, foto_url } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE pessoas SET nome=$1, email=$2, telefone=$3, linkedin=$4, github=$5,
       portfolio=$6, resumo=$7, foto_url=$8, updated_at=NOW()
       WHERE id=$9 RETURNING *`,
      [nome, email, telefone, linkedin, github, portfolio, resumo, foto_url, id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Pessoa não encontrada' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /pessoas/:id
const remove = async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query('DELETE FROM pessoas WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ error: 'Pessoa não encontrada' });
    res.json({ message: 'Pessoa removida com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAll, getById, create, update, remove };