// /routes/auth.js
import express from 'express';
import { authMiddleware } from '../../../api/auth/verify/authMiddleware.js';

const router = express.Router();

router.get('/verify', authMiddleware, (req, res) => {
  res.status(200).json({
    message: 'Token is valid',
    user: req.user,
  });
});

export default router;
