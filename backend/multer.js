const multer = require("multer");
const path = require("path");

// ✅ Use correct callback signature (req, file, cb) in destination
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname); // ✅ get real extension like .jpg, .png
    const baseName = path.basename(file.originalname, ext); // removes extension
    cb(null, baseName + "-" + uniqueSuffix + ext); // ✅ keeps original extension
  },
});

exports.upload = multer({ storage });
