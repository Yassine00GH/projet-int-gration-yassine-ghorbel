const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { uploadArticleImage, listImages } = require('../controllers/uploadController');
const { authMiddleware, authorize } = require('../middleware/auth');

// Configuration du stockage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../../uploads/articles');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'art-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) return cb(null, true);
        cb(new Error('Format non supporté'));
    }
});

/**
 * @route   POST /api/uploads/article
 */
router.post('/article', authMiddleware, authorize('admin', 'gestionnaire', 'agent'), upload.single('file'), uploadArticleImage);

/**
 * @route   GET /api/uploads/list
 */
router.get('/list', authMiddleware, authorize('admin', 'gestionnaire', 'agent'), listImages);

module.exports = router;
