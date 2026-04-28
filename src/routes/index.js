const { Router } = require('express');
const pessoasCtrl = require('../controllers/pessoasController');
const {
  experienciasController,
  formacoesController,
  habilidadesController,
  projetosController,
  certificadosController,
  idiomasController,
} = require('../controllers/subControllers');

const router = Router();

// ── PESSOAS ──────────────────────────────────────────────────────────────────
router.get   ('/pessoas',          pessoasCtrl.getAll);
router.get   ('/pessoas/:id',      pessoasCtrl.getById);   // retorna currículo completo
router.post  ('/pessoas',          pessoasCtrl.create);
router.put   ('/pessoas/:id',      pessoasCtrl.update);
router.delete('/pessoas/:id',      pessoasCtrl.remove);

// helper para registrar rotas de sub-entidades
function sub(path, ctrl) {
  router.get   (path,        ctrl.getAll);
  router.get   (path + '/:id', ctrl.getById);
  router.post  (path,        ctrl.create);
  router.put   (path + '/:id', ctrl.update);
  router.delete(path + '/:id', ctrl.remove);
}

// ── SUB-ENTIDADES ─────────────────────────────────────────────────────────────
sub('/pessoas/:pessoaId/experiencias', experienciasController);
sub('/pessoas/:pessoaId/formacoes',    formacoesController);
sub('/pessoas/:pessoaId/habilidades',  habilidadesController);
sub('/pessoas/:pessoaId/projetos',     projetosController);
sub('/pessoas/:pessoaId/certificados', certificadosController);
sub('/pessoas/:pessoaId/idiomas',      idiomasController);

module.exports = router;