const multer = require("multer");
const path = require("path");

const fileFilter = (req, file, callback) => {
    const allowedExtensions = /jpeg|jpg|png|gif/;
    const extname = allowedExtensions.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedExtensions.test(file.mimetype);

    if (extname && mimetype) {
        return callback(null, true);
    } else {
        callback(new Error("Apenas arquivos de imagem são permitidos!"));
    }
};

module.exports = (caminho = null, tamanhoArq = 3) => {
    if (caminho == null) {
        // Versão com armazenamento em SGBD
        const storage = multer.memoryStorage();
        upload = multer({
            storage: storage,
            limits: { fileSize: tamanhoArq * 1024 * 1024 },
            fileFilter: fileFilter,
        });
    } else {
        // Versão com armazenamento em diretório
        var storagePasta = multer.diskStorage({
            destination: (req, file, callback) => {
                callback(null, caminho); // diretório de destino
            },
            filename: (req, file, callback) => {
                // renomeando o arquivo para evitar duplicidade de nomes
                callback(
                    null,
                    file.fieldname + "-" + Date.now() + path.extname(file.originalname)
                );
            },
        });

        upload = multer({
            storage: storagePasta,
            limits: { fileSize: tamanhoArq * 1024 * 1024 },
            fileFilter: fileFilter,
        });
    }

    return (campoArquivo) => {
        return (req, res, next) => {
            req.session.errorMulter = null;
            upload.single(campoArquivo)(req, res, function (err) {
                if (err instanceof multer.MulterError) {
                    req.session.errorMulter = {
                        value: '',
                        msg: err.message,
                        path: campoArquivo
                    };
                } else if (err) {
                    req.session.errorMulter = {
                        value: '',
                        msg: err.message,
                        path: campoArquivo
                    };
                }
                next();
            });
        };
    };
};