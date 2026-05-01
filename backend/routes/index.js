const router = require('express').Router();
const auth = require('../controllers/authController');
const projects = require('../controllers/projectController');
const tasks = require('../controllers/taskController');
const users = require('../controllers/userController');
const { auth: protect, adminOnly } = require('../middleware/auth');

// Auth
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.me);

// Projects
router.get('/projects', protect, projects.getAll);
router.post('/projects', protect, projects.create);
router.get('/projects/:id', protect, projects.getOne);
router.put('/projects/:id', protect, projects.update);
router.delete('/projects/:id', protect, projects.remove);
router.post('/projects/:id/members', protect, projects.addMember);
router.delete('/projects/:id/members/:userId', protect, projects.removeMember);

// Tasks
router.get('/tasks', protect, tasks.getAll);
router.get('/tasks/overdue', protect, tasks.getOverdue);
router.get('/tasks/stats', protect, tasks.getStats);
router.post('/tasks', protect, tasks.create);
router.put('/tasks/:id', protect, tasks.update);
router.delete('/tasks/:id', protect, tasks.remove);

// Users (admin)
router.get('/users', protect, adminOnly, users.getAll);
router.patch('/users/:id/role', protect, adminOnly, users.updateRole);
router.delete('/users/:id', protect, adminOnly, users.remove);

module.exports = router;
