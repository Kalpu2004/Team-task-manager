const { Project, User, ProjectMember, Task } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.findAll({ include: [{ model: User, as: 'owner', attributes: ['id','name','email'] }] });
    } else {
      const memberships = await ProjectMember.findAll({ where: { userId: req.user.id } });
      const ids = memberships.map(m => m.projectId);
      const owned = await Project.findAll({ where: { ownerId: req.user.id } });
      const ownedIds = owned.map(p => p.id);
      const allIds = [...new Set([...ids, ...ownedIds])];
      projects = await Project.findAll({ where: { id: { [Op.in]: allIds } }, include: [{ model: User, as: 'owner', attributes: ['id','name','email'] }] });
    }
    res.json(projects);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.create = async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await Project.create({ name, description, ownerId: req.user.id });
    await ProjectMember.create({ projectId: project.id, userId: req.user.id, role: 'admin' });
    res.status(201).json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.getOne = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id','name','email'] },
        { model: User, as: 'members', attributes: ['id','name','email'], through: { attributes: ['role'] } },
        { model: Task, as: 'tasks', include: [{ model: User, as: 'assignee', attributes: ['id','name'] }] }
      ]
    });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.update = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.ownerId !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    await project.update(req.body);
    res.json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.remove = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.ownerId !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    await project.destroy();
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.addMember = async (req, res) => {
  try {
    const { email, role } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const exists = await ProjectMember.findOne({ where: { projectId: req.params.id, userId: user.id } });
    if (exists) return res.status(400).json({ message: 'Already a member' });
    await ProjectMember.create({ projectId: req.params.id, userId: user.id, role: role || 'member' });
    res.status(201).json({ message: 'Member added' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.removeMember = async (req, res) => {
  try {
    await ProjectMember.destroy({ where: { projectId: req.params.id, userId: req.params.userId } });
    res.json({ message: 'Member removed' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};
