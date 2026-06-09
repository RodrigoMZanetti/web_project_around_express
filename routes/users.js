const router = require('express').Router();
const {
  getUsers,
  getUserById,
  getCurrentUser,
  userPatchNameAndBody,
  userPatchAvatar,
} = require('../controllers/users.js');

router.get('/', getUsers);
router.get('/me', getCurrentUser);
router.get('/:id', getUserById);

router.patch('/me', userPatchNameAndBody);
router.patch('/me/avatar', userPatchAvatar);

module.exports = router;
