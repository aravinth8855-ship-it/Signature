'use strict';
module.exports=(sequelize,T)=>sequelize.define('Bookmark',{id:{type:T.INTEGER.UNSIGNED,autoIncrement:true,primaryKey:true},userId:{type:T.INTEGER.UNSIGNED,allowNull:false},path:{type:T.STRING(280),allowNull:false},title:{type:T.STRING(255),allowNull:false}},{tableName:'bookmarks',indexes:[{unique:true,fields:['userId','path']}]});
