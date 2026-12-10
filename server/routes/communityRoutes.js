const express = require('express');
const {
  getCommunities,
  getCommunityByName,
  createCommunity,
  updateCommunity,
  deleteCommunity,
  toggleJoinCommunity,
  getCommunityRules,
} = require('../controllers/communityController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createCommunityValidator, updateCommunityValidator } = require('../validators/communityValidator');

const router = express.Router();

router.get('/', getCommunities);
router.post('/', protect, createCommunityValidator, validate, createCommunity);
router.get('/:name/rules', getCommunityRules);
router.post('/:name/join', protect, toggleJoinCommunity);
router.get('/:name', getCommunityByName);
router.put('/:name', protect, updateCommunityValidator, validate, updateCommunity);
router.delete('/:name', protect, deleteCommunity);

module.exports = router;
