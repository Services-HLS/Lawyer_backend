const sharp = require('sharp');
const path = require('path');

const optimizeImage = async (req, res, next) => {
  if (!req.file) return next();
  
  const width = parseInt(req.query.width) || 800;
  const quality = parseInt(req.query.quality) || 80;
  
  try {
    const optimizedBuffer = await sharp(req.file.buffer)
      .resize(width, null, { withoutEnlargement: true })
      .jpeg({ quality, progressive: true })
      .toBuffer();
    
    req.file.buffer = optimizedBuffer;
    req.file.size = optimizedBuffer.length;
    next();
  } catch (error) {
    console.error('Image optimization error:', error);
    next();
  }
};

module.exports = optimizeImage;