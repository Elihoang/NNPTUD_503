var express = require('express');
var router = express.Router();
let { dataUser, dataRole } = require('../utils/data2');

// Helper: tìm user theo username
function findUser(username) {
  return dataUser.find(function (e) {
    return e.username === username && !e.isDeleted;
  });
}

// GET /users - Lấy tất cả users (ẩn password)
router.get('/', function (req, res) {
  let result = dataUser
    .filter(function (e) { return !e.isDeleted; })
    .map(function (e) {
      let { password, ...safe } = e;
      return safe;
    });
  res.send(result);
});

// GET /users/:username - Lấy user theo username
router.get('/:username', function (req, res) {
  let username = req.params.username;
  let user = findUser(username);
  if (!user) {
    return res.status(404).send({ message: 'USER NOT FOUND' });
  }
  let { password, ...safe } = user;
  res.send(safe);
});

// POST /users - Tạo user mới
router.post('/', function (req, res) {
  let { username, password, email, fullName, avatarUrl, roleId } = req.body;
  if (!username || !password || !email) {
    return res.status(400).send({ message: 'username, password và email là bắt buộc' });
  }
  // Kiểm tra username đã tồn tại
  if (dataUser.find(function (e) { return e.username === username; })) {
    return res.status(409).send({ message: 'USERNAME ĐÃ TỒN TẠI' });
  }
  // Tìm role
  let role = dataRole.find(function (e) { return e.id === roleId && !e.isDeleted; });
  if (!role && roleId) {
    return res.status(404).send({ message: 'ROLE NOT FOUND' });
  }
  let newUser = {
    username,
    password,
    email,
    fullName: fullName || '',
    avatarUrl: avatarUrl || '',
    status: true,
    loginCount: 0,
    role: role
      ? { id: role.id, name: role.name, description: role.description }
      : null,
    creationAt: new Date(Date.now()),
    updatedAt: new Date(Date.now()),
  };
  dataUser.push(newUser);
  let { password: pw, ...safe } = newUser;
  res.status(201).send(safe);
});

// PUT /users/:username - Cập nhật user
router.put('/:username', function (req, res) {
  let username = req.params.username;
  let user = findUser(username);
  if (!user) {
    return res.status(404).send({ message: 'USER NOT FOUND' });
  }
  let allowedFields = ['email', 'fullName', 'avatarUrl', 'status', 'password'];
  allowedFields.forEach(function (key) {
    if (req.body[key] !== undefined) {
      user[key] = req.body[key];
    }
  });
  // Cập nhật role nếu có roleId
  if (req.body.roleId) {
    let role = dataRole.find(function (e) {
      return e.id === req.body.roleId && !e.isDeleted;
    });
    if (!role) {
      return res.status(404).send({ message: 'ROLE NOT FOUND' });
    }
    user.role = { id: role.id, name: role.name, description: role.description };
  }
  user.updatedAt = new Date(Date.now());
  let { password, ...safe } = user;
  res.send(safe);
});

// DELETE /users/:username - Xoá mềm user
router.delete('/:username', function (req, res) {
  let username = req.params.username;
  let user = findUser(username);
  if (!user) {
    return res.status(404).send({ message: 'USER NOT FOUND' });
  }
  user.isDeleted = true;
  user.updatedAt = new Date(Date.now());
  let { password, ...safe } = user;
  res.send(safe);
});

module.exports = router;
