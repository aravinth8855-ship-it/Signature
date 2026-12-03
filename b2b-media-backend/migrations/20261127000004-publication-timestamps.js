'use strict';
const tables=['achievements','products','supplier_enquiries','business_videos'];
module.exports={async up(q,S){for(const t of tables)await q.addColumn(t,'publishedAt',{type:S.DATE,allowNull:true});},async down(q){for(const t of tables)await q.removeColumn(t,'publishedAt');}};
