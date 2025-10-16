// Middleware para verificar se o usuário é admin
function verificarAdmin(req, res, next) {
    if (req.session.admin && req.session.admin.isAdmin) {
        return next();
    }
    // Se não for admin, redireciona para login do admin
    req.flash('error', 'Acesso negado. Faça login como administrador.');
    res.redirect('/admin/login');
}

// Middleware para impedir acesso de usuários comuns às rotas admin
function bloquearUsuarioComum(req, res, next) {
    if (req.session.usuario && !req.session.admin) {
        req.flash('error', 'Acesso negado. Esta área é restrita a administradores.');
        return res.redirect('/');
    }
    next();
}

module.exports = { verificarAdmin, bloquearUsuarioComum };