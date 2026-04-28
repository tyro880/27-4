const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticateToken, (req, res) => {
  const { type, name, description, location, latitude, longitude, photo_base64 } = req.body;

  if (!type || !name) {
    return res.status(400).json({ error: '类型和名称不能为空' });
  }

  const validTypes = ['craft', 'shop', 'building'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: '无效的风物类型' });
  }

  db.run(`INSERT INTO entries (user_id, type, name, description, location, latitude, longitude, photo_base64, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [req.user.id, type, name, description, location, latitude, longitude, photo_base64],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '提交失败' });
      }

      res.status(201).json({
        message: '提交成功',
        entry: {
          id: this.lastID,
          user_id: req.user.id,
          type,
          name,
          description,
          location,
          latitude,
          longitude,
          status: 'pending'
        }
      });
    });
});

router.get('/my', authenticateToken, (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT e.*, u.username as author_name 
               FROM entries e 
               LEFT JOIN users u ON e.user_id = u.id 
               WHERE e.user_id = ?`;
  const params = [req.user.id];

  if (status) {
    query += ` AND e.status = ?`;
    params.push(status);
  }

  query += ` ORDER BY e.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, entries) => {
    if (err) {
      return res.status(500).json({ error: '获取列表失败' });
    }

    let countQuery = `SELECT COUNT(*) as total FROM entries WHERE user_id = ?`;
    const countParams = [req.user.id];

    if (status) {
      countQuery += ` AND status = ?`;
      countParams.push(status);
    }

    db.get(countQuery, countParams, (err, result) => {
      if (err) {
        return res.status(500).json({ error: '获取总数失败' });
      }

      res.json({
        entries,
        pagination: {
          total: result.total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(result.total / limit)
        }
      });
    });
  });
});

router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.get(`SELECT e.*, u.username as author_name 
          FROM entries e 
          LEFT JOIN users u ON e.user_id = u.id 
          WHERE e.id = ?`, [id], (err, entry) => {
    if (err) {
      return res.status(500).json({ error: '获取详情失败' });
    }

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权访问此记录' });
    }

    res.json(entry);
  });
});

router.put('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { type, name, description, location, latitude, longitude, photo_base64 } = req.body;

  db.get(`SELECT * FROM entries WHERE id = ?`, [id], (err, entry) => {
    if (err) {
      return res.status(500).json({ error: '获取记录失败' });
    }

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权修改此记录' });
    }

    if (entry.status !== 'pending') {
      return res.status(400).json({ error: '只能修改待审核的记录' });
    }

    const validTypes = ['craft', 'shop', 'building'];
    const newType = type && validTypes.includes(type) ? type : entry.type;

    db.run(`UPDATE entries SET type = ?, name = ?, description = ?, location = ?, 
             latitude = ?, longitude = ?, photo_base64 = ? WHERE id = ?`,
      [
        newType,
        name || entry.name,
        description !== undefined ? description : entry.description,
        location !== undefined ? location : entry.location,
        latitude !== undefined ? latitude : entry.latitude,
        longitude !== undefined ? longitude : entry.longitude,
        photo_base64 !== undefined ? photo_base64 : entry.photo_base64,
        id
      ],
      (err) => {
        if (err) {
          return res.status(500).json({ error: '更新失败' });
        }

        res.json({ message: '更新成功' });
      });
  });
});

router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.get(`SELECT * FROM entries WHERE id = ?`, [id], (err, entry) => {
    if (err) {
      return res.status(500).json({ error: '获取记录失败' });
    }

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.user_id !== req.user.id) {
      return res.status(403).json({ error: '无权删除此记录' });
    }

    if (entry.status !== 'pending') {
      return res.status(400).json({ error: '只能删除待审核的记录' });
    }

    db.run(`DELETE FROM entries WHERE id = ?`, [id], (err) => {
      if (err) {
        return res.status(500).json({ error: '删除失败' });
      }

      res.json({ message: '删除成功' });
    });
  });
});

module.exports = router;
