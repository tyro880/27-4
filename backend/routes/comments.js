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

router.get('/entry/:entryId', async (req, res) => {
  try {
    const { entryId } = req.params;
    
    const entry = await getAsync(
      `SELECT id FROM entries WHERE id = ? AND status = 'approved'`, 
      [entryId]
    );
    
    if (!entry) {
      return res.status(404).json({ error: '风物不存在或未通过审核' });
    }
    
    const comments = await queryAsync(
      `SELECT id, entry_id, nickname, content, created_at 
       FROM comments 
       WHERE entry_id = ? 
       ORDER BY created_at DESC`,
      [entryId]
    );
    
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取评论失败' });
  }
});

router.post('/entry/:entryId', async (req, res) => {
  try {
    const { entryId } = req.params;
    const { nickname, content } = req.body;
    
    if (!nickname || !nickname.trim()) {
      return res.status(400).json({ error: '昵称不能为空' });
    }
    
    if (!content || !content.trim()) {
      return res.status(400).json({ error: '评论内容不能为空' });
    }
    
    if (nickname.length > 20) {
      return res.status(400).json({ error: '昵称不能超过20个字符' });
    }
    
    if (content.length > 500) {
      return res.status(400).json({ error: '评论内容不能超过500个字符' });
    }
    
    const entry = await getAsync(
      `SELECT id FROM entries WHERE id = ? AND status = 'approved'`, 
      [entryId]
    );
    
    if (!entry) {
      return res.status(404).json({ error: '风物不存在或未通过审核' });
    }
    
    const result = await runAsync(
      `INSERT INTO comments (entry_id, nickname, content) VALUES (?, ?, ?)`,
      [parseInt(entryId), nickname.trim(), content.trim()]
    );
    
    const newComment = await getAsync(
      `SELECT id, entry_id, nickname, content, created_at FROM comments WHERE id = ?`,
      [result.lastID]
    );
    
    res.status(201).json({
      message: '评论提交成功',
      comment: newComment
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '提交评论失败' });
  }
});

router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { entryName, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = '1=1';
    const params = [];
    
    if (entryName && entryName.trim()) {
      whereClause += ` AND e.name LIKE ?`;
      params.push(`%${entryName.trim()}%`);
    }
    
    const countResult = await getAsync(
      `SELECT COUNT(*) as total 
       FROM comments c 
       LEFT JOIN entries e ON c.entry_id = e.id 
       WHERE ${whereClause}`,
      params
    );
    
    const comments = await queryAsync(
      `SELECT c.id, c.entry_id, c.nickname, c.content, c.created_at, 
              e.name as entry_name, e.type as entry_type
       FROM comments c 
       LEFT JOIN entries e ON c.entry_id = e.id 
       WHERE ${whereClause}
       ORDER BY c.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );
    
    res.json({
      comments,
      pagination: {
        total: countResult.total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.total / limit)
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取评论列表失败' });
  }
});

router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const comment = await getAsync(
      `SELECT id FROM comments WHERE id = ?`,
      [id]
    );
    
    if (!comment) {
      return res.status(404).json({ error: '评论不存在' });
    }
    
    await runAsync(
      `DELETE FROM comments WHERE id = ?`,
      [id]
    );
    
    res.json({ message: '删除成功' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '删除评论失败' });
  }
});

module.exports = router;
