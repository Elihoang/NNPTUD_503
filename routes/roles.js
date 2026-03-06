var express = require('express');
var router = express.Router();
let { dataRole, dataUser } = require('../utils/data2');

// Helper: tạo ID mới cho role (dạng r1, r2, ...)
function genRoleId(data) {
  let nums = data.map(function (e) {
    return parseInt(e.id.replace('r', ''));
  });
  return 'r' + (Math.max(...nums) + 1);
}

// GET /roles - Lấy tất cả roles
router.get('/', function (req, res) {
  let result = dataRole.filter(function (e) {
    return !e.isDeleted;
  });
  res.send(result);
});

// GET /roles/:id - Lấy role theo id
router.get('/:id', function (req, res) {
  let id = req.params.id;
  let result = dataRole.find(function (e) {
    return e.id === id && !e.isDeleted;
  });
  if (result) {
    res.send(result);
  } else {
    res.status(404).send({ message: 'ROLE NOT FOUND' });
  }
});

// GET /roles/:id/users - Lấy tất cả users thuộc role
router.get('/:id/users', function (req, res) {
  let id = req.params.id;
  let role = dataRole.find(function (e) {
    return e.id === id && !e.isDeleted;
  });
  if (!role) {
    return res.status(404).send({ message: 'ROLE NOT FOUND' });
  }
  let users = dataUser.filter(function (e) {
    return e.role.id === id && !e.isDeleted;
  });
  res.send(users);
});

// POST /roles - Tạo role mới
router.post('/', function (req, res) {
  if (!req.body.name) {
    return res.status(400).send({ message: 'name is required' });
  }
  let newRole = {
    id: genRoleId(dataRole),
    name: req.body.name,
    description: req.body.description || '',
    creationAt: new Date(Date.now()),
    updatedAt: new Date(Date.now()),
  };
  dataRole.push(newRole);
  res.status(201).send(newRole);
});

// PUT /roles/:id - Cập nhật role
router.put('/:id', function (req, res) {
  let id = req.params.id;
  let role = dataRole.find(function (e) {
    return e.id === id && !e.isDeleted;
  });
  if (!role) {
    return res.status(404).send({ message: 'ROLE NOT FOUND' });
  }
  let allowedFields = ['name', 'description'];
  allowedFields.forEach(function (key) {
    if (req.body[key] !== undefined) {
      role[key] = req.body[key];
    }
  });
  role.updatedAt = new Date(Date.now());
  res.send(role);
});

// DELETE /roles/:id - Xoá mềm role
router.delete('/:id', function (req, res) {
  let id = req.params.id;
  let role = dataRole.find(function (e) {
    return e.id === id && !e.isDeleted;
  });
  if (!role) {
    return res.status(404).send({ message: 'ROLE NOT FOUND' });
  }
  role.isDeleted = true;
  role.updatedAt = new Date(Date.now());
  res.send(role);
});

module.exports = router;
