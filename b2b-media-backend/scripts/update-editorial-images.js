'use strict';
require('dotenv').config({quiet:true});
const db = require('../models');
const rows = require('../data/verified-editorial.json');
async function main() {
  if (process.env.NODE_ENV === 'production' || !['localhost','127.0.0.1'].includes(process.env.DB_HOST || '127.0.0.1')) throw Error('Use a local development database only.');
  await db.sequelize.transaction(async transaction => {
    for (const r of rows) {
      const title = {businessId:null,title:r.title};
      const targets = [[db.BusinessStory,'coverImage',title],[db.BusinessStrategy,'coverImage',title],[db.Achievement,'image',title],[db.Product,'image',{slug:'editorial-'+r.key}],[db.ResourcePost,'coverImage',{slug:'editorial-'+r.key}]];
      let count=0;
      for (const [model,field,where] of targets) {
        const [n] = await model.update({[field]:r.image},{where,transaction}); count+=n;
      }
      console.log(`${r.key}: ${count} matched/updated rows`);
    }
  });
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>db.sequelize.close());
