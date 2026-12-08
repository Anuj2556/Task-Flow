const db = require('../Config/db');

async function createTask(userId, title, description, status = 'pending', priority = 'medium', category = 'General', dueDate = null) {
    const sql = `
        INSERT INTO tasks (user_id, title, description, status, priority, category, due_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [userId, title, description, status, priority, category, dueDate]);
    return result;
}

async function findTasksByUserId(userId, filters = {}) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, Math.max(1, filters.limit || 50));
    const offset = (page - 1) * limit;

    let sql = `
        SELECT id, user_id, title, description, status, priority, category, due_date, created_at, updated_at
        FROM tasks
        WHERE user_id = ?
    `;
    const params = [userId];

    if (filters.status) {
        sql += ` AND status = ?`;
        params.push(filters.status);
    }

    if (filters.sortBy === 'dueDate') {
        sql += ` ORDER BY due_date IS NULL, due_date ASC, created_at DESC`;
    } else {
        sql += ` ORDER BY created_at DESC`;
    }

    sql += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const [rows] = await db.execute(sql, params);

    // Get total count for pagination metadata
    let countSql = `SELECT COUNT(*) as total FROM tasks WHERE user_id = ?`;
    const countParams = [userId];
    if (filters.status) {
        countSql += ` AND status = ?`;
        countParams.push(filters.status);
    }
    const [countRows] = await db.execute(countSql, countParams);
    const total = countRows[0].total;

    return {
        tasks: rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
    };
}

async function getTaskSummaryByUserId(userId, today) {
    const sql = `
        SELECT
            COUNT(*) AS total,
            COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed,
            COALESCE(SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END), 0) AS inProgress,
            COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0) AS pending,
            COALESCE(SUM(CASE WHEN due_date = ? AND status <> 'completed' THEN 1 ELSE 0 END), 0) AS dueToday,
            COALESCE(SUM(CASE WHEN due_date < ? AND status <> 'completed' THEN 1 ELSE 0 END), 0) AS overdue
        FROM tasks
        WHERE user_id = ?
    `;
    const [rows] = await db.execute(sql, [today, today, userId]);
    const summary = rows[0];

    return {
        total: Number(summary.total),
        completed: Number(summary.completed),
        inProgress: Number(summary.inProgress),
        pending: Number(summary.pending),
        dueToday: Number(summary.dueToday),
        overdue: Number(summary.overdue)
    };
}

async function findTaskByIdAndUserId(taskId, userId) {
    const sql = `
        SELECT id, user_id, title, description, status, priority, category, due_date, created_at, updated_at
        FROM tasks
        WHERE id = ? AND user_id = ?
    `;
    const [rows] = await db.execute(sql, [taskId, userId]);
    return rows[0] || null;
}

async function updateTask(taskId, userId, title, description, status, priority, category, dueDate) {
    const sql = `
        UPDATE tasks
        SET title = ?, description = ?, status = ?, priority = ?, category = ?, due_date = ?
        WHERE id = ? AND user_id = ?
    `;
    const [result] = await db.execute(sql, [title, description, status, priority, category, dueDate, taskId, userId]);
    return result;
}

async function deleteTask(taskId, userId) {
    const sql = `
        DELETE FROM tasks
        WHERE id = ? AND user_id = ?
    `;
    const [result] = await db.execute(sql, [taskId, userId]);
    return result;
}

module.exports = {
    createTask,
    findTasksByUserId,
    getTaskSummaryByUserId,
    findTaskByIdAndUserId,
    updateTask,
    deleteTask
};