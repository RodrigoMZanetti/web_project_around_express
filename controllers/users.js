const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../models/user.js');

const ERROR_CODE = 400;

const getUsers = (req, res) => {
  users
    .find()
    .then((users) => res.json(users))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return res.status(ERROR_CODE).json({ message: 'Invalid data' });
      }
      res.status(500).json({ message: 'User does not exist' });
    });
};

const getUserById = (req, res) => {
  const { id } = req.params;

  users
    .findById(id)
    .orFail(() => {
      const error = new Error('No users were found with that ID');
      error.statusCode = 404;
      throw error;
    })
    .then((user) => {
      res.json(user);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(ERROR_CODE).json({ message: 'Invalid id' });
      }
      if (err.statusCode === 404) {
        return res.status(404).json({ message: 'Not Found' });
      }
      res.status(500).json({ message: 'User does not exist' });
    });
};

const createUsers = (req, res) => {
  const { name, about, avatar, email, password } = req.body;
  bcrypt
    .hash(password, 10)
    .then((hash) =>
      users.create({
        name,
        about,
        avatar,
        email,
        password: hash,
      }),
    )
    .then((user) => res.json(user))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return res.status(ERROR_CODE).json({ message: 'Invalid data' });
      }
      res.status(500).json({ message: 'Something went wrong' });
    });
};

const userPatchNameAndBody = (req, res) => {
  const { name, about } = req.body;
  const id = req.user._id;
  users
    .findByIdAndUpdate(id, { $set: { name, about } }, { new: true })
    .orFail(() => {
      const error = new Error('No users were found with that ID');
      error.statusCode = 404;
      throw error;
    })
    .then((user) => {
      res.json(user);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(ERROR_CODE).json({ message: 'Invalid id' });
      }
      if (err.statusCode === 404) {
        return res.status(404).json({ message: 'Not Found' });
      }
      res.status(500).json({ message: 'User does not exist' });
    });
};

const userPatchAvatar = (req, res) => {
  const { avatar } = req.body;
  const id = req.user._id;
  users
    .findByIdAndUpdate(id, { $set: { avatar } }, { new: true })
    .orFail(() => {
      const error = new Error('No users were found with that ID');
      error.statusCode = 404;
      throw error;
    })
    .then((user) => {
      res.json(user);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(ERROR_CODE).json({ message: 'Invalid id' });
      }
      if (err.statusCode === 404) {
        return res.status(404).json({ message: 'Not Found' });
      }
      res.status(500).json({ message: 'User does not exist' });
    });
};

const login = (req, res) => {
  const { email, password } = req.body;

  users
    .findOne({ email })
    .select('+password')
    .then((user) => {
      if (!user) {
        return res.status(401).json({ message: 'Incorrect email or password' });
      }
      return bcrypt.compare(password, user.password).then((matched) => {
        if (!matched) {
          return res
            .status(401)
            .json({ message: 'Incorrect email or password' });
        }
        const token = jwt.sign({ _id: user._id }, 'some-secret-key', {
          expiresIn: '7d',
        });
        return res.json({ token });
      });
    })
    .catch(() => res.status(500).json({ message: 'Something went wrong' }));
};

const getCurrentUser = (req, res) => {
  const user = req.user._id;
  users
    .findById(user)
    .then((user) => res.json(user))
    .catch(() => res.status(500).json({ message: 'Something went wrong' }));
};

module.exports = {
  getUsers,
  getUserById,
  createUsers,
  userPatchNameAndBody,
  userPatchAvatar,
  login,
  getCurrentUser,
};
