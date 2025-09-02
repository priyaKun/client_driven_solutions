const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// Create a new task
router.post('/', authMiddleware, async (req, res) => {
    try {
        const task = new Task({
            title: req.body.title,
            description: req.body.description,
            owner: req.user.uid
        });
        await task.save();
        res.status(201).json(task);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get all tasks (user sees their own, admin sees all)
router.get('/', authMiddleware, async (req, res) => {
    try {
        const userRole = req.user.role;
        let tasks;
        if (userRole === 'admin') {
            tasks = await Task.find();
        } else {
            tasks = await Task.find({ owner: req.user.uid });
        }
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update a task
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        if (task.owner !== req.user.uid && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }
        task.title = req.body.title;
        task.description = req.body.description;
        await task.save();
        res.json(task);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a task (admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        await Task.deleteOne({ _id: req.params.id });
        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;