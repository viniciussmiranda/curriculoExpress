/**
 * Fábrica de controllers para entidades filhas de `pessoas`.
 * Evita repetição de código para experiências, formações, habilidades, etc.
 *
 * @param {string} tabela  – nome da tabela no banco
 * @param {string[]} campos – colunas (sem id, pessoa_id, created_at, updated_at)
 * @param {string[]} obrigatorios – campos que não podem ser nulos
 */
function makeController(tabela, campos, obrigatorios = []) {
  const placeholders = (inicio = 1) =>
    campos.map((_, i) => `$${i + inicio}`).join(', ');

  const setClause = () =>
    campos.map((c, i) => `${c}=$${i + 1}`).join(', ');

  // GET /pessoas/:pessoaId/<tabela>
  const getAll = async (req, res) => {
    const { pessoaId } = req.params;
    try {
      const { rows } = await pool.query(
        `SELECT * FROM ${tabela} WHERE pessoa_id=$1 ORDER BY id`,
        [pessoaId]
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

  // GET /pessoas/:pessoaId/<tabela>/:id
  const getById = async (req, res) => {
    const { pessoaId, id } = req.params;
    try {
      const { rows } = await pool.query(
        `SELECT * FROM ${tabela} WHERE id=$1 AND pessoa_id=$2`,
        [id, pessoaId]
      );
      if (!rows.length) return res.status(404).json({ error: 'Registro não encontrado' });
      res.json(rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

  // POST /pessoas/:pessoaId/<tabela>
  const create = async (req, res) => {
    const { pessoaId } = req.params;
    for (const campo of obrigatorios) {
      if (!req.body[campo]) return res.status(400).json({ error: `${campo} é obrigatório` });
    }
    const valores = campos.map((c) => req.body[c] ?? null);
    try {
      const { rows } = await pool.query(
        `INSERT INTO ${tabela} (pessoa_id, ${campos.join(', ')})
         VALUES ($1, ${placeholders(2)}) RETURNING *`,
        [pessoaId, ...valores]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

  // PUT /pessoas/:pessoaId/<tabela>/:id
  const update = async (req, res) => {
    const { pessoaId, id } = req.params;
    const valores = campos.map((c) => req.body[c] ?? null);
    try {
      const { rows } = await pool.query(
        `UPDATE ${tabela} SET ${setClause()}, updated_at=NOW()
         WHERE id=$${campos.length + 1} AND pessoa_id=$${campos.length + 2} RETURNING *`,
        [...valores, id, pessoaId]
      );
      if (!rows.length) return res.status(404).json({ error: 'Registro não encontrado' });
      res.json(rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

  // DELETE /pessoas/:pessoaId/<tabela>/:id
  const remove = async (req, res) => {
    const { pessoaId, id } = req.params;
    try {
      const { rowCount } = await pool.query(
        `DELETE FROM ${tabela} WHERE id=$1 AND pessoa_id=$2`,
        [id, pessoaId]
      );
      if (!rowCount) return res.status(404).json({ error: 'Registro não encontrado' });
      res.json({ message: 'Removido com sucesso' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };

  return { getAll, getById, create, update, remove };
}

const pool = require('../db/connection');

const experienciasController = makeController(
  'experiencias',
  ['empresa', 'cargo', 'descricao', 'data_inicio', 'data_fim', 'atual'],
  ['empresa', 'cargo', 'data_inicio']
);

const formacoesController = makeController(
  'formacoes',
  ['instituicao', 'curso', 'grau', 'data_inicio', 'data_fim', 'atual'],
  ['instituicao', 'curso', 'data_inicio']
);

const habilidadesController = makeController(
  'habilidades',
  ['nome', 'nivel', 'categoria'],
  ['nome']
);

const projetosController = makeController(
  'projetos',
  ['nome', 'descricao', 'url', 'repositorio', 'data_inicio', 'data_fim'],
  ['nome']
);

const certificadosController = makeController(
  'certificados',
  ['nome', 'emissor', 'data_emissao', 'url'],
  ['nome']
);

const idiomasController = makeController(
  'idiomas',
  ['idioma', 'nivel'],
  ['idioma']
);

module.exports = {
  experienciasController,
  formacoesController,
  habilidadesController,
  projetosController,
  certificadosController,
  idiomasController,
};