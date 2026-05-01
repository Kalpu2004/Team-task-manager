const { Task, User, Project, ProjectMember } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const { projectId, status, assigneeId } = req.query;
    const where = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (assigneeId) where.assigneeId = assigneeId;
    if (req.user.role !== 'admin') where.assigneeId = req.user.id;
    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id','name','email'] },
        { model: Project, as: 'project', attributes: ['id','name'] }
      ],
      order: [['dueDate', 'ASC']]
    });
    res.json(tasks);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getOverdue = async (req, res) => {
  try {
    const where = { dueDate: { [Op.lt]: new Date() }, status: { [Op.ne]: 'done' } };
    if (req.user.role !== 'admin') where.assigneeId = req.user.id;
    const tasks = await Task.findAll({
      where,
      include: [{ model: User, as: 'assignee', attributes: ['id','name'] }, { model: Project, as: 'project', attributes: ['id','name'] }]
    });
    res.json(tasks);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.create = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, projectId, assigneeId } = req.body;
    const task = await Task.create({ title, description, status, priority, dueDate, projectId, assigneeId });
    const full = await Task.findByPk(task.id, { include: [{ model: User, as: 'assignee', attributes: ['id','name'] }] });
    res.status(201).json(full);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.update = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role === 'member' && task.assigneeId !== req.user.id)
      return res.status(403).json({ message: 'Forbidden' });
    await task.update(req.body);
    const full = await Task.findByPk(task.id, { include: [{ model: User, as: 'assignee', attributes: ['id','name'] }, { model: Project, as: 'project', attributes: ['id','name'] }] });
    res.json(full);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.remove = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role !== 'admin' && task.assigneeId !== req.user.id)
      return res.status(403).json({ message: 'Forbidden' });
    await task.destroy();
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getStats = async (req, res) => {
  try {
    const where = req.user.role !== 'admin' ? { assigneeId: req.user.id } : {};
    const [total, todo, inProgress, done, overdue] = await Promise.all([
      Task.count({ where }),
      Task.count({ where: { ...where, status: 'todo' } }),
      Task.count({ where: { ...where, status: 'in_progress' } }),
      Task.count({ where: { ...where, status: 'done' } }),
      Task.count({ where: { ...where, dueDate: { [Op.lt]: new Date() }, status: { [Op.ne]: 'done' } } })
    ]);
    res.json({ total, todo, inProgress, done, overdue });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
