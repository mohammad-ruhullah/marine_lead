import { Router } from 'express';
import { searchLeads, saveLead, getLibraryLeads, exportLeads } from '../controllers/leadController';

const router = Router();

router.post('/search', searchLeads);
router.post('/save', saveLead);
router.get('/library', getLibraryLeads);
router.get('/export', exportLeads);

export default router;
