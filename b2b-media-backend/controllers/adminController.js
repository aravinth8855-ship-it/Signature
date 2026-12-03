const { Op } = require('sequelize');
const {sendMail}=require('../services/mailService');
const {
  User, Business, ResourcePost, ResourceCategory, Question, Answer,
} = require('../models');
const { CONTENT_TYPES } = require('../services/moderationService');
const { applyStatus } = require('../services/statusService');
const { collectBusinessFiles } = require('../services/businessService');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { ok, created } = require('../utils/response');
const { paginate, paged } = require('../utils/pagination');
const pick = require('../utils/pick');
const { removeFiles, collectFiles } = require('../utils/fileUtils');

// ---------- dashboard ----------

// GET /api/admin/stats
exports.stats = asyncHandler(async (req, res) => {
  const pendingEntries = await Promise.all(
    Object.entries(CONTENT_TYPES).map(async ([type, Model]) => [type, await Model.count({ where: { status: 'PENDING' } })])
  );
  const [users, businessAdmins, businesses, resourcePosts, resourceCategories, questions, answers] = await Promise.all([
    User.count(),
    User.count({ where: { role: 'BUSINESS_ADMIN' } }),
    Business.count(),
    ResourcePost.count(),
    ResourceCategory.count(),
    Question.count(),
    Answer.count(),
  ]);
  return ok(res, {
    totals: { users, businessAdmins, businesses, resourcePosts, resourceCategories, questions, answers },
    pendingApproval: Object.fromEntries(pendingEntries),
  });
});

// ---------- users ----------

exports.listUsers = asyncHandler(async (req, res) => {
  const pg = paginate(req.query);
  const where = {};
  if (req.query.role) where.role = req.query.role;
  if (req.query.q) where[Op.or] = ['name', 'email'].map((f) => ({ [f]: { [Op.like]: `%${req.query.q}%` } }));
  const { rows, count } = await User.findAndCountAll({
    where,
    include: [{ model: Business, as: 'business', attributes: ['id', 'companyName', 'slug', 'status'] }],
    order: [['createdAt', 'DESC']],
    limit: pg.limit,
    offset: pg.offset,
    distinct: true,
  });
  return ok(res, paged(rows, count, pg));
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, { include: [{ model: Business, as: 'business' }] });
  if (!user) throw new AppError('User not found', 404);
  return ok(res, user);
});

exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  // Super Admin created this account directly, so it skips the OTP step and can log in right away.
  const user = await User.create({ name, email, password, role: role || 'BUSINESS_ADMIN', isEmailVerified: true });
  return created(res, user, 'User created');
});

exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (req.body.role && req.body.role !== user.role && user.id === req.user.id) {
    throw new AppError('You cannot change your own role', 400);
  }
  user.set(pick(req.body, ['name', 'email', 'role']));
  if (req.body.password) user.password = req.body.password;
  await user.save();
  return ok(res, user, 'User updated');
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, { include: [{ model: Business, as: 'business' }] });
  if (!user) throw new AppError('User not found', 404);
  if (user.id === req.user.id) throw new AppError('You cannot delete your own account', 400);
  const files = user.business ? await collectBusinessFiles(user.business) : [];
  await user.destroy(); // business + content, questions, answers and notifications cascade
  removeFiles(files);
  return ok(res, null, 'User deleted');
});

// ---------- moderation (approve / reject) ----------

const modelFor = (type) => {
  const Model = CONTENT_TYPES[type];
  if (!Model) throw new AppError(`Unknown content type "${type}". Use one of: ${Object.keys(CONTENT_TYPES).join(', ')}`, 400);
  return Model;
};

// GET /api/admin/pending — how many items of each type are waiting for approval
exports.pending = asyncHandler(async (req, res) => {
  const entries = await Promise.all(
    Object.entries(CONTENT_TYPES).map(async ([type, Model]) => [type, await Model.count({ where: { status: 'PENDING' } })])
  );
  return ok(res, Object.fromEntries(entries));
});

// GET /api/admin/content/:type?status=PENDING — the approval queue (defaults to PENDING; status=all for everything)
exports.listContent = asyncHandler(async (req, res) => {
  const Model = modelFor(req.params.type);
  const pg = paginate(req.query);
  const where = {};
  const status = req.query.status || 'PENDING';
  if (status !== 'all') where.status = status;
  // ?businessId=<id> -> one business; ?businessId=none -> platform posts (no business)
  if (req.query.businessId && Model.rawAttributes.businessId) {
    where.businessId = req.query.businessId === 'none' ? null : req.query.businessId;
  }

  const include = [];
  if (Model.associations.business) include.push({ model: Business, as: 'business', attributes: ['id', 'companyName', 'slug'] });
  if (Model.associations.owner) include.push({ model: User, as: 'owner', attributes: ['id', 'name', 'email'] });
  if (Model.associations.user) include.push({ model: User, as: 'user', attributes: ['id', 'name', 'email'] });

  const { rows, count } = await Model.findAndCountAll({
    where,
    include,
    order: [['createdAt', 'ASC']], // oldest first: review in submission order
    limit: pg.limit,
    offset: pg.offset,
    distinct: true,
  });
  return ok(res, paged(rows, count, pg));
});

// PATCH /api/admin/content/:type/:id/status  { "status": "PUBLISHED" | "REJECTED" | "PENDING" | "DRAFT" }
exports.setStatus = asyncHandler(async (req, res) => {
  const Model = modelFor(req.params.type);
  const item = await Model.findByPk(req.params.id);
  if (!item) throw new AppError('Content not found', 404);
  if (req.body.status === 'PUBLISHED' && item.businessId) { const business = await Business.findByPk(item.businessId); if(!business || business.status!=='PUBLISHED') throw new AppError('Approve the business account first',409); }
  if (Model.rawAttributes.reviewReason) { const reason=typeof req.body.reason==='string'?req.body.reason.trim().slice(0,2000):''; if(req.body.status==='REJECTED'&&!reason) throw new AppError('Enter a rejection reason',400); item.reviewReason=req.body.status==='REJECTED'?reason:null; }
  applyStatus(item, req.body.status);
  await item.save();
  if (['PUBLISHED','REJECTED'].includes(req.body.status) && Model.rawAttributes.reviewReason) {
    try { const business=Model===Business?item:(item.businessId?await Business.findByPk(item.businessId):null); const owner=business&&await User.findByPk(business.userId); if(owner)await sendMail({to:owner.email,subject:'Signature review update',text:`${Model===Business?'Business profile':'Content'}: ${req.body.status}${item.reviewReason?'\nReason: '+item.reviewReason:''}`}); }catch(err){console.error('Review email delivery failed:',err.message);}
  }
  return ok(res, item, `Status set to ${req.body.status}`);
});

// DELETE /api/admin/content/:type/:id
exports.deleteContent = asyncHandler(async (req, res) => {
  const Model = modelFor(req.params.type);
  const item = await Model.findByPk(req.params.id);
  if (!item) throw new AppError('Content not found', 404);
  const files = Model === Business ? await collectBusinessFiles(item) : collectFiles(item);
  await item.destroy();
  removeFiles(files);
  return ok(res, null, 'Content deleted');
});

const {Subscriber}=require('../models');
exports.listSubscribers = asyncHandler(async (req, res) => {
  const pg = paginate(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 190) : '';
  const where = search ? { email: { [Op.like]: `%${search.replace(/[\\%_]/g, '\\$&')}%` } } : {};
  const [result, total, active] = await Promise.all([
    Subscriber.findAndCountAll({ where, attributes: ['id', 'email', 'isActive', 'createdAt'], order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: pg.limit, offset: pg.offset }),
    Subscriber.count(), Subscriber.count({ where: { isActive: true } })
  ]);
  return ok(res, { ...paged(result.rows, result.count, pg), statistics: { total, active, inactive: total - active } });
});
exports.updateSubscriber=asyncHandler(async(req,res)=>{const s=await Subscriber.findByPk(req.params.id);if(!s)throw new AppError('Subscriber not found',404);if(req.body.isActive!==false)throw new AppError('Only unsubscribe is allowed; the user must opt in again',400);await s.update({isActive:false});return ok(res,null,'Unsubscribed');});
exports.listMedia=asyncHandler(async(req,res)=>{const fs=require('fs').promises,path=require('path');const {UPLOAD_ROOT}=require('../config/upload');const files=[];for(const dir of ['images','thumbnails','videos','documents']){let entries=[];try{entries=await fs.readdir(path.join(UPLOAD_ROOT,dir),{withFileTypes:true});}catch(e){if(e.code!=='ENOENT')throw e;}for(const ent of entries)if(ent.isFile())files.push({path:`/uploads/${dir}/${ent.name}`,name:ent.name,type:dir});}return ok(res,files);});
