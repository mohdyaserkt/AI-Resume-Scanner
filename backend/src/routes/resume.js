import express from 'express';
import { 
  uploadResume, 
  analyzeResume, 
  getJobRoles 
} from '../controllers/resumeController.js';
import { authMiddleware } from '../middleware/auth.js';
import upload, { handleUploadError } from '../middleware/upload.js';

const router = express.Router();

 
router.get('/job-roles', getJobRoles);

 
router.post(
  '/upload', 
  authMiddleware,
  upload.single('resume'),
  handleUploadError,
  uploadResume
);

router.post('/analyze', authMiddleware, analyzeResume);

export default router;