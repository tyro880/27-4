const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, requireAdmin, (req, res) => {
  const { status, type, userId, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = `SELECT e.*, u.username as author_name 
               FROM entries e 
               LEFT JOIN users u ON e.user_id = u.id WHERE 1=1`;
  const params = [];

  if (status) {
    query += ` AND e.status = ?`;
    params.push(status);
  }

  if (type) {
    query += ` AND e.type = ?`;
    params.push(type);
  }

  if (userId) {
    query += ` AND e.user_id = ?`;
    params.push(parseInt(userId));
  }

  query += ` ORDER BY e.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, entries) => {
    if (err) {
      return res.status(500).json({ error: '获取列表失败' });
    }

    let countQuery = `SELECT COUNT(*) as total FROM entries WHERE 1=1`;
    const countParams = [];

    if (status) {
      countQuery += ` AND status = ?`;
      countParams.push(status);
    }

    if (type) {
      countQuery += ` AND type = ?`;
      countParams.push(type);
    }

    if (userId) {
      countQuery += ` AND user_id = ?`;
      countParams.push(parseInt(userId));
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

router.post('/:id/review', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, review_comment } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: '无效的审核状态' });
  }

  db.get(`SELECT * FROM entries WHERE id = ?`, [id], (err, entry) => {
    if (err) {
      return res.status(500).json({ error: '获取记录失败' });
    }

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.status !== 'pending') {
      return res.status(400).json({ error: '该记录已审核' });
    }

    db.run(`UPDATE entries SET status = ?, review_comment = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, review_comment || null, id],
      (err) => {
        if (err) {
          return res.status(500).json({ error: '审核失败' });
        }

        res.json({
          message: status === 'approved' ? '审核通过' : '审核驳回',
          entry: {
            id: entry.id,
            status,
            review_comment: review_comment || null
          }
        });
      });
  });
});

module.exports = router;
