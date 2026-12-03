const factory = require('./factories/businessContentFactory');
const { SupplierEnquiry } = require('../models');

const controller = factory({
  Model: SupplierEnquiry,
  label: 'Enquiry',
  fields: ['title', 'description', 'category', 'location', 'contactInfo'],
  searchFields: ['title', 'description'],
  filterFields: ['category', 'location'],
});

const asyncHandler = require('../utils/asyncHandler');
const { created, ok } = require('../utils/response');
const { ROLES } = require('../config/constants');
const pick = require('../utils/pick');
controller.createFromUser = asyncHandler(async (req,res,next) => {
  if (req.user.role !== ROLES.USER) return controller.create(req,res,next);
  const data = pick(req.body,['title','description','category','location','contactInfo']);
  const enquiry = await SupplierEnquiry.create({...data,businessId:null,submittedBy:req.user.id,status:'PENDING'});
  return created(res,enquiry,'Enquiry submitted for review');
});
controller.mySubmissions = asyncHandler(async (req,res,next) => {
  if (req.user.role !== ROLES.USER) return controller.mine(req,res,next);
  const items = await SupplierEnquiry.findAll({where:{submittedBy:req.user.id},order:[['createdAt','DESC']],limit:50});
  return ok(res,{items});
});
module.exports = controller;
