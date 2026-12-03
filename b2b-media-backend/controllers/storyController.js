const factory = require('./factories/businessContentFactory');
const { BusinessStory } = require('../models');

module.exports = factory({
  Model: BusinessStory,
  label: 'Story',
  fields: ['title', 'content','titleTa','contentTa','sourceName','sourceUrl'],
  fileMap: { coverImage: 'coverImage', coverImage2: 'coverImage2' },
});
