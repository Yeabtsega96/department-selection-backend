
import multer from "multer";
import path from "path";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = [".csv", ".xlsx"];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return callback(
        new Error("Only CSV and XLSX files are allowed."),
      );
    }

    callback(null, true);
  },
});

export const uploadImportFile = upload.single("file");
