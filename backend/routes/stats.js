const express = require('express');
const { db } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', authenticateToken, requireAdmin, (req, res) => {
  const stats = {};

  db.get(`SELECT COUNT(*) as total FROM entries`, [], (err, totalResult) => {
    if (err) {
      return res.status(500).json({ error: '获取统计数据失败' });
    }
    stats.total = totalResult.total;

    db.get(`SELECT COUNT(*) as pending FROM entries WHERE status = 'pending'`, [], (err, pendingResult) => {
      if (err) {
        return res.status(500).json({ error: '获取统计数据失败' });
      }
      stats.pending = pendingResult.pending;

      db.get(`SELECT COUNT(*) as approved FROM entries WHERE status = 'approved'`, [], (err, approvedResult) => {
        if (err) {
          return res.status(500).json({ error: '获取统计数据失败' });
        }
        stats.approved = approvedResult.approved;

        db.get(`SELECT COUNT(*) as rejected FROM entries WHERE status = 'rejected'`, [], (err, rejectedResult) => {
          if (err) {
            return res.status(500).json({ error: '获取统计数据失败' });
          }
          stats.rejected = rejectedResult.rejected;

          db.all(`SELECT type, COUNT(*) as count FROM entries GROUP BY type`, [], (err, typeResult) => {
            if (err) {
              return res.status(500).json({ error: '获取统计数据失败' });
            }
            stats.byType = typeResult.reduce((acc, item) => {
              acc[item.type] = item.count;
              return acc;
            }, {});

            db.all(`SELECT 
                      strftime('%Y-%m', created_at) as month,
                      COUNT(*) as count
                    FROM entries
                    GROUP BY strftime('%Y-%m', created_at)
                    ORDER BY month DESC
                    LIMIT 12`, [], (err, monthlyResult) => {
              if (err) {
                return res.status(500).json({ error: '获取统计数据失败' });
              }
              stats.monthly = monthlyResult;

              db.all(`SELECT 
                        u.id,
                        u.username,
                        COUNT(e.id) as entry_count,
                        SUM(CASE WHEN e.status = 'approved' THEN 1 ELSE 0 END) as approved_count
                      FROM users u
                      LEFT JOIN entries e ON u.id = e.user_id
                      WHERE u.role = 'collector'
                      GROUP BY u.id
                      ORDER BY entry_count DESC`, [], (err, userStats) => {
                if (err) {
                  return res.status(500).json({ error: '获取统计数据失败' });
                }
                stats.users = userStats;

                res.json(stats);
              });
            });
          });
        });
      });
    });
  });
});

router.get('/public', (req, res) => {
  db.all(`SELECT 
            e.id,
            e.type,
            e.name,
            e.description,
            e.location,
            e.latitude,
            e.longitude,
            e.photo_base64,
            e.created_at,
            u.username as author_name
          FROM entries e
          LEFT JOIN users u ON e.user_id = u.id
          WHERE e.status = 'approved'
          ORDER BY e.created_at DESC`, [], (err, entries) => {
    if (err) {
      return res.status(500).json({ error: '获取数据失败' });
    }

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
  });
});

module.exports = router;
