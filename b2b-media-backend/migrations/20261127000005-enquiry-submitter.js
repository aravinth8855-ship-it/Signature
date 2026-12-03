'use strict';
module.exports = {
  async up(q, S) {
    await q.addColumn('supplier_enquiries', 'submittedBy', {type:S.INTEGER.UNSIGNED,allowNull:true,references:{model:'users',key:'id'},onDelete:'SET NULL',onUpdate:'CASCADE'});
  },
  async down(q) { await q.removeColumn('supplier_enquiries','submittedBy'); }
};
