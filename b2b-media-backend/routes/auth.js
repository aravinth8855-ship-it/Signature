const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const rules = require('../middlewares/validators').auth;

// Local per-IP throttle; use shared rate limiting in multi-server production.
const buckets = new Map();
const throttle = (req,res,next) => {const now=Date.now(); for(const [k,v] of buckets) if(v.until<now) buckets.delete(k); const k=req.ip+':'+req.path; const v=buckets.get(k)||{count:0,until:now+60000}; v.count++; buckets.set(k,v); if(v.count>12)return res.status(429).json({success:false,message:'Too many requests. Try again shortly.'}); next();};
router.use(throttle);
router.post('/forgot-password',validate(rules.resendOtp),ctrl.requestReset);
router.post('/reset-password',validate(rules.reset),ctrl.resetPassword);
router.post('/register', validate(rules.register), ctrl.register);
router.post('/verify-otp', validate(rules.verifyOtp), ctrl.verifyOtp);
router.post('/resend-otp', validate(rules.resendOtp), ctrl.resendOtp);
router.post('/login', validate(rules.login), ctrl.login);
router.get('/me', authenticate, ctrl.me);
router.put('/me', authenticate, ctrl.updateMe);
router.put('/change-password', authenticate, validate(rules.changePassword), ctrl.changePassword);

module.exports = router;
