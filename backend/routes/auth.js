const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userRole = role && ['collector', 'admin'].includes(role) ? role : 'collector';

  db.run(`INSERT INTO users (username, password, role) VALUES (?, ?, ?)`, 
    [username, hashedPassword, userRole], 
    function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({ error: '用户名已存在' });
        }
        return res.status(500).json({ error: '注册失败' });
      }

      const token = jwt.sign(
        { id: this.lastID, username, role: userRole },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        message: '注册成功',
        token,
        user: { id: this.lastID, username, role: userRole }
      });
    });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: '登录失败' });
    }

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: '登录成功',
      token,
      user: { id: user.id, username: user.username, role: user.role }
    });
  });
});

router.get('/profile', authenticateToken, (req, res) => {
  db.get(`SELECT id, username, role, created_at FROM users WHERE id = ?`, 
    [req.user.id], (err, user) => {
      if (err) {
        return res.status(500).json({ error: '获取用户信息失败' });
      }
      res.json(user);
    });
});

module.exports = router;
