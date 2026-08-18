/**
 * Cloudinary Configuration & Upload Helper (config/cloudinary.js)
 * 
 * Configures Cloudinary SDK v2 with credentials from environment variables.
 * Exports a helper function to upload memory buffer streams directly to Cloudinary.
 */

const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');
const dotenv = require('dotenv');

dotenv.config();

// Configure Cloudinary SDK with environment credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads a file Buffer directly to Cloudinary using upload_stream.
 * 
 * @param {Buffer} fileBuffer - File buffer from Multer memory storage
 * @param {string} folder - Target Cloudinary folder (default: 'civicfix_issues')
 * @returns {Promise<string>} - Resolves to the secure URL of the uploaded image
 */
const uploadToCloudinary = (fileBuffer, folder = 'civicfix_issues') => {
  return new Promise((resolve, reject) => {
    // Verify Cloudinary configuration
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.warn('⚠️ Cloudinary environment variables missing. Falling back to dummy URL.');
      return resolve('https://images.unsplash.com/photo-1584467735871-8e85353a8413?q=80&w=800');
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'image'
      },
      (error, result) => {
        if (error) {
          console.error('❌ Cloudinary Upload Error:', error);
          return reject(new Error('Failed to upload image to Cloudinary.'));
        }
        resolve(result.secure_url);
      }
    );

    // Convert Buffer to Readable Stream and pipe to Cloudinary stream
    const readableStream = new Readable();
    readableStream.push(fileBuffer);
    readableStream.push(null); // Signals end of stream
    readableStream.pipe(uploadStream);
  });
};

module.exports = {
  cloudinary,
  uploadToCloudinary
};
