import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
} from '../controllers/applicationController.js';

const router = Router();

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

router.get('/', asyncHandler(getApplications));
router.get('/:id', asyncHandler(getApplicationById));
router.post('/', asyncHandler(createApplication));
router.patch('/:id', asyncHandler(updateApplication));
router.delete('/:id', asyncHandler(deleteApplication));

export default router;
