const multer = require('multer');

// Store uploaded images temporarily in memory
const storage = multer.memoryStorage();

// Accept image files only
const fileFilter = (req, file, callback) => {
    if (file.mimetype.startsWith('image/')) {
        callback(null, true);
    } else {
        callback(new Error('Only image files are allowed!'), false);
    }
};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024 // Maximum 20 MB
    }
});

module.exports = upload;
