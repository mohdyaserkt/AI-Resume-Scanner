import express from 'express';
import { 
  getScanHistory, 
  getScanDetails, 
  deleteScan 
} from '../controllers/scanController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();


router.get('/', authMiddleware, getScanHistory);


router.get('/:id', authMiddleware, getScanDetails);

router.delete('/:id', authMiddleware, deleteScan);

export default router;