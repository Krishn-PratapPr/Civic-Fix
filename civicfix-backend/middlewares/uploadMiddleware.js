/**
 * File Upload Middleware (middlewares/uploadMiddleware.js)
 * 
 * Configures Multer to store uploaded files in memory as Node.js Buffer objects.
 * Memory storage allows easy streaming directly to Cloudinary without leaving temporary local files.
 */

const multer = require('multer');

// Configure Multer for In-Memory Storage
const storage = multer.memoryStorage();

// File Filter to allow image files only
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only JPEG, PNG, JPG, and WEBP image files are allowed.'), false);
  }
};

// Initialize Multer Instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit per file
  }
});

// Middleware for a single image upload (Field name: 'image')
const uploadSingleImage = upload.single('image');

/**
 * Wrapper middleware to catch Multer errors (file size, format) gracefully.
 */
const uploadImage = (req, res, next) => {
  uploadSingleImage(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size limit exceeded. Maximum allowed size is 5MB.'
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    next();
  });
};

module.exports = {
  uploadImage
};
