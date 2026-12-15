let _cloudinary = null;
let _configured = false;

function getCloudinary() {
  if (!_cloudinary) {
    _cloudinary = require("cloudinary").v2;
  }
  if (!_configured) {
    _configured = true;
    if (process.env.CLOUDINARY_URL) {
      _cloudinary.config({ secure: true });
    } else if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      _cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
        api_key: process.env.CLOUDINARY_API_KEY.trim(),
        api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
        secure: true,
      });
    } else if (process.env.CLOUDINARY_CLOUD_NAME) {
      _cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
        secure: true,
      });
    }
  }
  return _cloudinary;
}

const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        ((process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) ||
          process.env.CLOUDINARY_UPLOAD_PRESET))
  );
};

module.exports = { getCloudinary, isCloudinaryConfigured };
