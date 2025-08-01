// const PerfilModel = require('../models/model-perfil');
// const uploader = require('../utils/uploader')('app/public/imagens/perfil');
// const path = require('path');
// const fs = require('fs');

// exports.buscarPerfil = async (req, res) => {
//   try {
//     const perfil = await PerfilModel.buscarPorUsuarioId(req.session.usuario.id);
    
//     // Verifica se a imagem está no banco ou no sistema de arquivos
//     let fotoUrl = null;
//     if (perfil?.ImgPathPerfil) {
//       fotoUrl = `/imagens/perfil/${perfil.ImgPathPerfil}`;
//     } else if (perfil?.ImgPerfil) {
//       fotoUrl = `/perfil/imagem/${perfil.id}`; // Rota para servir imagens do banco
//     }
    
//     res.json({
//       success: true,
//       data: {
//         NomeUsuario: perfil?.NomeUsuario || '',
//         Descricao: perfil?.Descricao || '',
//         FotoUrl: fotoUrl
//       }
//     });
//   } catch (error) {
//     console.error("Erro ao buscar perfil:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: 'Erro ao buscar perfil' 
//     });
//   }
// };

// // exports.atualizarPerfil = [
// //   uploader('fotoPerfil'),
// //   async (req, res) => {
// //     try {
// //       const { nomeUsuario, descricao, removerFoto } = req.body;
// //       const usuarioId = req.session.usuario.id;
      
// //       // Busca o perfil atual
// //       const perfilAtual = await PerfilModel.buscarPorUsuarioId(usuarioId);
      
// //       // Define o novo nome do arquivo (ou mantém o atual)
// //       let nomeArquivo = perfilAtual?.ImgPathPerfil;
      
// //       // Lógica para remoção/manutenção da foto
// //       if (removerFoto === 'true') {
// //         // Remove a foto existente
// //         if (perfilAtual?.ImgPathPerfil) {
// //           const caminho = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
// //           if (fs.existsSync(caminho)) {
// //             fs.unlinkSync(caminho);
// //           }
// //         }
// //         nomeArquivo = null;
// //       } else if (req.file) {
// //         // Se enviou nova foto, remove a antiga (se existir)
// //         if (perfilAtual?.ImgPathPerfil) {
// //           const caminhoAntigo = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
// //           if (fs.existsSync(caminhoAntigo)) {
// //             fs.unlinkSync(caminhoAntigo);
// //           }
// //         }
// //         nomeArquivo = req.file.filename;
// //       }
      
// //       // Atualiza no banco
// //       await PerfilModel.criarOuAtualizar({
// //         UsuarioId: usuarioId,
// //         NomeUsuario: nomeUsuario,
// //         Descricao: descricao,
// //         ImgPathPerfil: nomeArquivo
// //       });

// //       res.json({ 
// //         success: true, 
// //         message: 'Perfil atualizado com sucesso!'
// //       });
// //     } catch (error) {
// //       console.error("Erro ao atualizar perfil:", error);
// //       res.status(500).json({ 
// //         success: false, 
// //         message: 'Erro ao atualizar perfil' 
// //       });
// //     }
// //   }
// // ];

// exports.atualizarPerfil = [
//   uploader('fotoPerfil'), // Seu middleware de upload
//   async (req, res) => {
//     try {
//       const { nomeUsuario, descricao, removerFoto } = req.body;
//       const usuarioId = req.session.usuario.id;
      
//       // Busca perfil atual
//       const perfilAtual = await PerfilModel.buscarPorUsuarioId(usuarioId);
      
//       // Define o novo nome do arquivo
//       let nomeArquivo = perfilAtual?.ImgPathPerfil;
      
//       // Lógica para remover/manter foto
//       if (removerFoto === 'true') {
//         // Remove a foto existente do sistema de arquivos
//         if (perfilAtual?.ImgPathPerfil) {
//           const caminho = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
//           if (fs.existsSync(caminho)) {
//             fs.unlinkSync(caminho);
//           }
//         }
//         nomeArquivo = null;
//       } 
//       // Se enviou nova foto
//       else if (req.file) {
//         // Remove a foto antiga se existir
//         if (perfilAtual?.ImgPathPerfil) {
//           const caminhoAntigo = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
//           if (fs.existsSync(caminhoAntigo)) {
//             fs.unlinkSync(caminhoAntigo);
//           }
//         }
//         nomeArquivo = req.file.filename;
//       }
      
//       // Atualiza no banco
//       await PerfilModel.criarOuAtualizar({
//         UsuarioId: usuarioId,
//         NomeUsuario: nomeUsuario,
//         Descricao: descricao,
//         ImgPathPerfil: nomeArquivo
//       });

//       res.json({ 
//         success: true, 
//         message: 'Perfil atualizado com sucesso!'
//       });
//     } catch (error) {
//       console.error("Erro ao atualizar perfil:", error);
      
//       // Remove a nova imagem se houve erro
//       if (req.file) {
//         const caminho = path.join(__dirname, '../../public/imagens/perfil', req.file.filename);
//         if (fs.existsSync(caminho)) {
//           fs.unlinkSync(caminho);
//         }
//       }
      
//       res.status(500).json({ 
//         success: false, 
//         message: 'Erro ao atualizar perfil' 
//       });
//     }
//   }
// ];

// // Rota para servir imagens do banco (adicione no router.js)
// exports.servirImagemPerfil = async (req, res) => {
//   try {
//     const perfil = await PerfilModel.buscarPorUsuarioId(req.params.usuarioId);
    
//     if (!perfil || !perfil.ImgPerfil) {
//       return res.status(404).send('Imagem não encontrada');
//     }

//     res.writeHead(200, {
//       'Content-Type': 'image/jpeg',
//       'Content-Length': perfil.ImgPerfil.length
//     });
    
//     res.end(perfil.ImgPerfil);
//   } catch (error) {
//     console.error('Erro ao servir imagem:', error);
//     res.status(500).send('Erro ao carregar imagem');
//   }
// };

const PerfilModel = require('../models/model-perfil');
const uploader = require('../utils/uploader')('app/public/imagens/perfil');
const path = require('path');
const fs = require('fs');

exports.buscarPerfil = async (req, res) => {
  try {
    const perfil = await PerfilModel.buscarPorUsuarioId(req.session.usuario.id);
    
    res.json({
      success: true,
      data: {
        NomeUsuario: perfil?.NomeUsuario || '',
        Descricao: perfil?.Descricao || '',
        ImgPathPerfil: perfil?.ImgPathPerfil || null
      }
    });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);
    res.status(500).json({ 
      success: false, 
      message: 'Erro ao buscar perfil' 
    });
  }
};

exports.atualizarPerfil = [
  uploader('fotoPerfil'),
  async (req, res) => {
    try {
      const { nomeUsuario, descricao, removerFoto } = req.body;
      const usuarioId = req.session.usuario.id;
      
      const perfilAtual = await PerfilModel.buscarPorUsuarioId(usuarioId);
      let nomeArquivo = perfilAtual?.ImgPathPerfil;

      if (removerFoto === 'true') {
        // Remove a foto existente
        if (perfilAtual?.ImgPathPerfil) {
          const caminho = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
          if (fs.existsSync(caminho)) {
            fs.unlinkSync(caminho);
          }
        }
        nomeArquivo = null;
      } else if (req.file) {
        // Remove a foto antiga se existir
        if (perfilAtual?.ImgPathPerfil) {
          const caminhoAntigo = path.join(__dirname, '../../public/imagens/perfil', perfilAtual.ImgPathPerfil);
          if (fs.existsSync(caminhoAntigo)) {
            fs.unlinkSync(caminhoAntigo);
          }
        }
        nomeArquivo = req.file.filename;
      }

      await PerfilModel.criarOuAtualizar({
        UsuarioId: usuarioId,
        NomeUsuario: nomeUsuario,
        Descricao: descricao,
        ImgPathPerfil: nomeArquivo
      });

      res.json({ 
        success: true, 
        message: 'Perfil atualizado com sucesso!',
        ImgPathPerfil: nomeArquivo  // Adiciona isso na resposta
      });
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      res.status(500).json({ 
        success: false, 
        message: 'Erro ao atualizar perfil' 
      });
    }
  }
];


