'use strict';
module.exports = { async up(q, S) {
 await q.changeColumn('users','role',{type:S.ENUM('SUPER_ADMIN','BUSINESS_ADMIN','USER'),allowNull:false,defaultValue:'USER'});
 await q.addColumn('users','otpAttempts',{type:S.INTEGER,allowNull:false,defaultValue:0});
 await q.addColumn('users','otpSentAt',{type:S.DATE});
 await q.addColumn('users','resetOtp',{type:S.STRING(255)});
 await q.addColumn('users','resetExpiresAt',{type:S.DATE});
 await q.addColumn('users','resetSentAt',{type:S.DATE});
 await q.addColumn('users','resetAttempts',{type:S.INTEGER,allowNull:false,defaultValue:0});
}, async down(q,S) { if ((await q.sequelize.query("SELECT id FROM users WHERE role='USER' LIMIT 1",{type:S.QueryTypes.SELECT})).length) throw new Error('Cannot downgrade while normal users exist'); for(const c of ['otpAttempts','otpSentAt','resetOtp','resetExpiresAt','resetSentAt','resetAttempts']) await q.removeColumn('users',c); await q.changeColumn('users','role',{type:S.ENUM('SUPER_ADMIN','BUSINESS_ADMIN'),allowNull:false,defaultValue:'BUSINESS_ADMIN'}); } };
