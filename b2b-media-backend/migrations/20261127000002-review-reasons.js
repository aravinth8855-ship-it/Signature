'use strict';
const tables=['businesses','business_stories','business_strategies','achievements','products','supplier_enquiries','business_videos'];
module.exports={async up(q,S){for(const t of tables)await q.addColumn(t,'reviewReason',{type:S.TEXT,allowNull:true});},async down(q){for(const t of tables)await q.removeColumn(t,'reviewReason');}};
