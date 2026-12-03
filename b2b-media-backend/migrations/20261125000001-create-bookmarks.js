'use strict';
const {DataTypes:T}=require('sequelize');
const {id,fk,timestamps}=require('../utils/migrationHelpers');
module.exports={async up(qi){await qi.createTable('bookmarks',{id,userId:fk('users'),path:{type:T.STRING(280),allowNull:false},title:{type:T.STRING(255),allowNull:false},...timestamps});await qi.addIndex('bookmarks',['userId','path'],{unique:true,name:'bookmarks_user_path'});},async down(qi){await qi.dropTable('bookmarks');}};
