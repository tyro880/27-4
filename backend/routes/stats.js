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

router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = {};

    const totalResult = await getAsync(`SELECT COUNT(*) as total FROM entries`);
    stats.total = totalResult.total;

    const pendingResult = await getAsync(`SELECT COUNT(*) as pending FROM entries WHERE status = 'pending'`);
    stats.pending = pendingResult.pending;

    const approvedResult = await getAsync(`SELECT COUNT(*) as approved FROM entries WHERE status = 'approved'`);
    stats.approved = approvedResult.approved;

    const rejectedResult = await getAsync(`SELECT COUNT(*) as rejected FROM entries WHERE status = 'rejected'`);
    stats.rejected = rejectedResult.rejected;

    const commentsThisWeekResult = await getAsync(`
      SELECT COUNT(*) as count 
      FROM comments 
      WHERE date(created_at) >= date('now', '-7 days')
    `);
    stats.commentsThisWeek = commentsThisWeekResult.count;

    const topEntriesResult = await queryAsync(`
      SELECT 
        e.id,
        e.name,
        e.type,
        COUNT(c.id) as comment_count
      FROM entries e
      LEFT JOIN comments c ON e.id = c.entry_id
      WHERE e.status = 'approved'
      GROUP BY e.id
      ORDER BY comment_count DESC, e.created_at DESC
      LIMIT 5
    `);
    stats.topEntries = topEntriesResult;

    const typeResult = await queryAsync(`SELECT type, COUNT(*) as count FROM entries GROUP BY type`);
    stats.byType = typeResult.reduce((acc, item) => {
      acc[item.type] = item.count;
      return acc;
    }, {});

    const dailyResult = await queryAsync(`
      SELECT 
        strftime('%Y-%m-%d', created_at) as date,
        COUNT(*) as count
      FROM entries
      WHERE date(created_at) >= date('now', '-7 days')
      GROUP BY date(created_at)
      ORDER BY date(created_at) ASC
    `);
    stats.daily = dailyResult;

    const userStats = await queryAsync(`
      SELECT 
        u.id,
        u.username,
        COUNT(e.id) as entry_count,
        SUM(CASE WHEN e.status = 'approved' THEN 1 ELSE 0 END) as approved_count
      FROM users u
      LEFT JOIN entries e ON u.id = e.user_id
      WHERE u.role = 'collector'
      GROUP BY u.id
      ORDER BY entry_count DESC
    `);
    stats.users = userStats;

    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取统计数据失败' });
  }
});

router.get('/public', async (req, res) => {
  try {
    const entries = await queryAsync(`
      SELECT 
        e.id,
        e.type,
        e.name,
        e.description,
        e.location,
        e.latitude,
        e.longitude,
        e.photo_base64,
        e.is_featured,
        e.created_at,
        u.username as author_name,
        (SELECT COUNT(*) FROM comments c WHERE c.entry_id = e.id) as comment_count
      FROM entries e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.status = 'approved'
      ORDER BY e.is_featured DESC, e.created_at DESC
    `);

    const stats = {
      total: entries.length,
      byType: {
        craft: 0,
        shop: 0,
        building: 0
      }
    };

    entries.forEach(entry => {
      if (entry.type === 'craft') stats.byType.craft++;
      if (entry.type === 'shop') stats.byType.shop++;
      if (entry.type === 'building') stats.byType.building++;
    });

    res.json({
      entries,
      stats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取数据失败' });
  }
});

module.exports = router;
