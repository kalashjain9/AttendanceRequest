const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const proofDir = path.join(uploadDir, 'proofs');
if (!fs.existsSync(proofDir)) {
  fs.mkdirSync(proofDir, { recursive: true });
}

const timetableDir = path.join(uploadDir, 'timetables');
if (!fs.existsSync(timetableDir)) {
  fs.mkdirSync(timetableDir, { recursive: true });
}

const csvDir = path.join(uploadDir, 'csv');
if (!fs.existsSync(csvDir)) {
  fs.mkdirSync(csvDir, { recursive: true });
}

// Proof upload
const proofStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, proofDir),
  filename: (req, file, cb) => {
    const uniqueName = `proof-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const uploadProof = multer({
  storage: proofStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only images (JPEG/PNG) and PDF files are allowed'));
  },
});

// CSV upload
const csvStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, csvDir),
  filename: (req, file, cb) => {
    cb(null, `csv-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const uploadCSV = multer({
  storage: csvStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === '.csv') {
      return cb(null, true);
    }
    cb(new Error('Only CSV files are allowed'));
  },
});

// Timetable image upload
const timetableStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, timetableDir),
  filename: (req, file, cb) => {
    cb(null, `timetable-${Date.now()}${path.extname(file.originalname)}`);
    },
});

const uploadTimetable = multer({
  storage: timetableStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = { uploadProof, uploadCSV, uploadTimetable };
