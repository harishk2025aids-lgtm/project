import Task from '../models/Task.js';
import ActivityLog from '../models/ActivityLog.js';

function taskScope(user) {
  return user.role === 'admin'
    ? {}
    : { $or: [{ createdBy: user._id }, { assignee: user._id }] };
}

export async function getDashboard(req, res) {
  const filter = taskScope(req.user);
  const activityFilter = req.user.role === 'admin' ? {} : { actor: req.user._id };
  const [statusCounts, tasks, activity] = await Promise.all([
    Task.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.find(filter).populate('assignee createdBy', 'name email role').sort('-updatedAt').limit(6),
    ActivityLog.find(activityFilter).populate('actor', 'name').sort('-createdAt').limit(10)
  ]);
  const counts = Object.fromEntries(statusCounts.map(({ _id, count }) => [_id, count]));
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  res.json({
    stats: {
      total,
      toDo: counts.todo || 0,
      inProgress: counts.doing || 0,
      completed: counts.done || 0
    },
    tasks,
    activity
  });
}

export async function getAnalytics(req, res) {
  const filter = taskScope(req.user);
  const [byStatus, byPriority] = await Promise.all([
    Task.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Task.aggregate([{ $match: filter }, { $group: { _id: '$priority', count: { $sum: 1 } } }, { $sort: { _id: 1 } }])
  ]);
  res.json({
    totalTasks: byStatus.reduce((sum, item) => sum + item.count, 0),
    byStatus: byStatus.map(({ _id, count }) => ({ status: _id, count })),
    byPriority: byPriority.map(({ _id, count }) => ({ priority: _id, count }))
  });
}
