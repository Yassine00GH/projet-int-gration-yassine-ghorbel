const path = require('path');
const fs = require('fs');

/**
 * @desc    Upload une image d'article
 * @route   POST /api/uploads/article
 */
const uploadArticleImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Aucun fichier téléchargé'
        });
    }

    // Retourner l'URL relative
    const imageUrl = `/uploads/articles/${req.file.filename}`;
    
    res.status(201).json({
        success: true,
        data: {
            url: imageUrl,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size
        }
    });
};

/**
 * @desc    Lister toutes les images stockées
 * @route   GET /api/uploads/list
 */
const listImages = (req, res) => {
    const uploadPath = path.join(__dirname, '../../uploads/articles');
    
    if (!fs.existsSync(uploadPath)) {
        return res.json({ success: true, data: [] });
    }

    fs.readdir(uploadPath, (err, files) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Erreur lors de la lecture du dossier' });
        }

        const images = files.map(file => ({
            url: `/uploads/articles/${file}`,
            name: file,
            size: fs.statSync(path.join(uploadPath, file)).size,
            date: fs.statSync(path.join(uploadPath, file)).mtime
        }));

        res.json({
            success: true,
            data: images.sort((a, b) => b.date - a.date)
        });
    });
};

module.exports = {
    uploadArticleImage,
    listImages
};
