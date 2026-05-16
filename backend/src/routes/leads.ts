import { Router } from 'express';
import {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead,
  exportLeadsCSV,
  getLeadStats,
} from '../controllers/leadsController';
import { authenticate, authorize } from '../middleware/auth';
import { leadValidation, updateLeadValidation } from '../middleware/validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/stats', getLeadStats);
router.get('/export', exportLeadsCSV);
router.get('/', getLeads);
router.post('/', leadValidation, createLead);
router.get('/:id', getLead);
router.put('/:id', updateLeadValidation, updateLead);
router.delete('/:id', authorize('admin', 'sales'), deleteLead);

export default router;
