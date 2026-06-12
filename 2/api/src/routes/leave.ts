import { Router } from 'express';
import {
  getLeaveBalanceController,
  applyLeaveController,
  getLeaveRecordsController,
  getAllLeaveRecordsController,
  getPendingApprovalsController,
  approveLeaveController,
  rejectLeaveController,
  getCalendarLeavesController,
  getUsersController,
  getDepartmentsController,
  updateUserBalanceController,
} from '../controllers/leaveController';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();

router.get('/balance', authenticate, getLeaveBalanceController);
router.post('/apply', authenticate, applyLeaveController);
router.get('/records', authenticate, getLeaveRecordsController);
router.get('/records/all', authenticate, requireRole('manager', 'hr'), getAllLeaveRecordsController);

router.get('/approval/pending', authenticate, requireRole('manager', 'hr'), getPendingApprovalsController);
router.post('/approval/:id/approve', authenticate, requireRole('manager', 'hr'), approveLeaveController);
router.post('/approval/:id/reject', authenticate, requireRole('manager', 'hr'), rejectLeaveController);

router.get('/calendar', authenticate, getCalendarLeavesController);

router.get('/users', authenticate, requireRole('hr', 'manager'), getUsersController);
router.get('/departments', authenticate, getDepartmentsController);
router.put('/users/:id/balance', authenticate, requireRole('hr'), updateUserBalanceController);

export default router;
