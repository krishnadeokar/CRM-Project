const multer = require('multer');
const path = require('path');

// Use memory storage — file buffer will be piped to GridFS in the controller
const storage = multer.memoryStorage();

// File filter - allow common document types and images
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname || mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only documents and images are allowed (jpeg, jpg, png, pdf, doc, docx)'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

module.exports = upload;
