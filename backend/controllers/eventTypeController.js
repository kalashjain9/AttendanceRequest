const EventType = require('../models/EventType');

// @desc    Get all event types
// @route   GET /api/event-types
exports.getEventTypes = async (req, res) => {
  try {
    const types = await EventType.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
    res.json(types);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create event type
// @route   POST /api/event-types
exports.createEventType = async (req, res) => {
  try {
    const type = await EventType.create(req.body);
    res.status(201).json(type);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete event type
// @route   DELETE /api/event-types/:id
exports.deleteEventType = async (req, res) => {
  try {
    const type = await EventType.findByPk(req.params.id);
    if (!type) return res.status(404).json({ message: 'Event type not found' });
    await type.update({ isActive: false });
    res.json({ message: 'Event type removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
