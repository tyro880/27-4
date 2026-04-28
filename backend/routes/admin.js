const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const queryAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const getAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const runAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, type, userId, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '1=1';
    const params = [];

    if (status) {
      whereClause += ` AND status = ?`;
      params.push(status);
    }

    if (type) {
      whereClause += ` AND type = ?`;
      params.push(type);
    }

    if (userId) {
      whereClause += ` AND user_id = ?`;
      params.push(parseInt(userId));
    }

    const entries = await queryAsync(
      `SELECT e.*, u.username as author_name,
              (SELECT COUNT(*) FROM comments c WHERE c.entry_id = e.id) as comment_count
       FROM entries e 
       LEFT JOIN users u ON e.user_id = u.id 
       WHERE ${whereClause.replace(/status = \?/g, 'e.status = ?').replace(/type = \?/g, 'e.type = ?').replace(/user_id = \?/g, 'e.user_id = ?')}
       ORDER BY e.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    const countResult = await getAsync(
      `SELECT COUNT(*) as total FROM entries WHERE ${whereClause}`,
      params
    );

    res.json({
      entries,
      pagination: {
        total: countResult.total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.total / limit)
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取列表失败' });
  }
});

router.post('/:id/review', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, review_comment } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: '无效的审核状态' });
    }

    const entry = await getAsync(`SELECT * FROM entries WHERE id = ?`, [id]);

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.status !== 'pending') {
      return res.status(400).json({ error: '该记录已审核' });
    }

    await runAsync(
      `UPDATE entries SET status = ?, review_comment = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [status, review_comment || null, id]
    );

    res.json({
      message: status === 'approved' ? '审核通过' : '审核驳回',
      entry: {
        id: entry.id,
        status,
        review_comment: review_comment || null
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '审核失败' });
  }
});

router.post('/:id/feature', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_featured } = req.body;

    if (typeof is_featured !== 'boolean' && typeof is_featured !== 'number') {
      return res.status(400).json({ error: '无效的精选状态' });
    }

    const entry = await getAsync(
      `SELECT * FROM entries WHERE id = ?`,
      [id]
    );

    if (!entry) {
      return res.status(404).json({ error: '记录不存在' });
    }

    if (entry.status !== 'approved') {
      return res.status(400).json({ error: '只能将已通过审核的风物设为精选' });
    }

    const featuredValue = is_featured ? 1 : 0;
    await runAsync(
      `UPDATE entries SET is_featured = ? WHERE id = ?`,
      [featuredValue, id]
    );

    res.json({
      message: featuredValue ? '已设为精选' : '已取消精选',
      entry: {
        id: entry.id,
        is_featured: featuredValue
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '操作失败' });
  }
});

module.exports = router;
