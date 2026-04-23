const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const auth = require('../middleware/authMiddleware');

// POST /api/items -> Add item
router.post('/items', auth, async (req, res) => {
    try {
        const newItem = new Item({
            ...req.body,
            userId: req.user.id
        });
        const item = await newItem.save();
        res.json(item);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// GET /api/items/search?name=xyz -> Search
router.get('/items/search', async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) return res.json([]);
        const items = await Item.find({ ItemName: { $regex: name, $options: 'i' } }).sort({ Date: -1 });
        res.json(items);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// GET /api/items -> View all items
router.get('/items', async (req, res) => {
    try {
        const items = await Item.find().sort({ Date: -1 });
        res.json(items);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// GET /api/items/:id -> View item by ID
router.get('/items/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });
        res.json(item);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Item not found' });
        res.status(500).send('Server error');
    }
});

// PUT /api/items/:id -> Update item
router.put('/items/:id', auth, async (req, res) => {
    try {
        let item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });
        
        // Ensure user owns item
        if (item.userId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        item = await Item.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
        res.json(item);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Item not found' });
        res.status(500).send('Server error');
    }
});

// DELETE /api/items/:id -> Delete item
router.delete('/items/:id', auth, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });

        // Ensure user owns item
        if (item.userId.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'Not authorized' });
        }

        await Item.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Item removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Item not found' });
        res.status(500).send('Server error');
    }
});

module.exports = router;
