const DenunciaModel = require("../models/model-denuncia");

const denunciaController = {
  exibirFormularioDenuncia: (req, res) => {
    const { tipo, id } = req.params;
    res.render('pages/denunciar', { 
      tipo: tipo === 'erro' ? 'erro' : tipo, 
      id: id || null 
    });
  },

  // Submeter denúncia de erro no sistema
  submeterDenunciaErro: async (req, res) => {
    try {
      const { motivo } = req.body;
      const usuario_denunciante = req.session.usuario.id;

      await DenunciaModel.criarDenuncia('erro_sistema', null, usuario_denunciante, motivo);

      req.flash('sucesso', 'Denúncia enviada com sucesso!');
      res.redirect('/'); // ou página anterior
    } catch (error) {
      console.error("Erro ao submeter denúncia de erro:", error);
      req.flash('erro', 'Erro interno ao enviar denúncia.');
      res.redirect('/denunciar/erro');
    }
  },

  // Submeter denúncia de comentário
  submeterDenunciaComentario: async (req, res) => {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const usuario_denunciante = req.session.usuario.id;

      await DenunciaModel.criarDenuncia('comentario', id, usuario_denunciante, motivo);

      req.flash('sucesso', 'Denúncia enviada com sucesso!');
      res.redirect('/'); // voltar para home
    } catch (error) {
      console.error("Erro ao submeter denúncia de comentário:", error);
      req.flash('erro', 'Erro interno ao enviar denúncia.');
      res.redirect(`/denunciar/comentario/${id}`);
    }
  },

  // Submeter denúncia de produto
  submeterDenunciaProduto: async (req, res) => {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const usuario_denunciante = req.session.usuario.id;

      await DenunciaModel.criarDenuncia('produto', id, usuario_denunciante, motivo);

      req.flash('sucesso', 'Denúncia enviada com sucesso!');
      res.redirect(`/produto/${id}`);
    } catch (error) {
      console.error("Erro ao submeter denúncia de produto:", error);
      req.flash('erro', 'Erro interno ao enviar denúncia.');
      res.redirect(`/denunciar/produto/${id}`);
    }
  },

  // Submeter denúncia de evento
  submeterDenunciaEvento: async (req, res) => {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const usuario_denunciante = req.session.usuario.id;

      await DenunciaModel.criarDenuncia('evento', id, usuario_denunciante, motivo);

      req.flash('sucesso', 'Denúncia enviada com sucesso!');
      res.redirect(`/evento/${id}`);
    } catch (error) {
      console.error("Erro ao submeter denúncia de evento:", error);
      req.flash('erro', 'Erro interno ao enviar denúncia.');
      res.redirect(`/denunciar/evento/${id}`);
    }
  },

  // Submeter denúncia de usuário
  submeterDenunciaUsuario: async (req, res) => {
    try {
      const { id } = req.params;
      const { motivo } = req.body;
      const usuario_denunciante = req.session.usuario.id;

      await DenunciaModel.criarDenuncia('usuario', id, usuario_denunciante, motivo);

      req.flash('sucesso', 'Denúncia enviada com sucesso!');
      res.redirect(`/vendedor/${id}`);
    } catch (error) {
      console.error("Erro ao submeter denúncia de usuário:", error);
      req.flash('erro', 'Erro interno ao enviar denúncia.');
      res.redirect(`/denunciar/usuario/${id}`);
    }
  }
};

module.exports = denunciaController;
