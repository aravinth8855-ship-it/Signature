'use strict';
module.exports={async up(q,S){for(const [name,type] of [['titleTa',S.STRING(255)],['contentTa',S.TEXT('long')],['sourceName',S.STRING(255)],['sourceUrl',S.STRING(500)]])await q.addColumn('business_stories',name,{type,allowNull:true});},async down(q){for(const n of ['titleTa','contentTa','sourceName','sourceUrl'])await q.removeColumn('business_stories',n);}};
