const Timetable = require('../models/Timetable');
const csv = require('csv-parser');
const fs = require('fs');
const { Op } = require('sequelize');

// @desc    Get timetable entries
// @route   GET /api/timetable
exports.getTimetable = async (req, res) => {
  try {
    const { year, division, day, batch, isActive } = req.query;
    const filter = {};
    if (year) filter.year = year;
    if (division) filter.division = division;
    if (day) filter.day = day;
    if (batch) filter.batch = batch;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    else filter.isActive = true;

    const entries = await Timetable.findAll({ where: filter, order: [['day', 'ASC'], ['startTime', 'ASC']] });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get lectures for specific dates (for student attendance request)
// @route   POST /api/timetable/lectures
exports.getLecturesForDates = async (req, res) => {
  try {
    const { dates, year, division, batch } = req.body;
    if (!dates || !dates.length) {
      return res.status(400).json({ message: 'Dates are required' });
    }

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const results = [];

    for (const dateStr of dates) {
      const date = new Date(dateStr);
      const dayName = dayNames[date.getDay()];

      if (dayName === 'Sunday') continue;

      const filter = {
        day: dayName,
        year: year || 'TY',
        division: division || 'A',
        isActive: true,
      };

      // Get lectures for the whole division AND the student's batch
      const lectures = await Timetable.findAll({
        where: {
          ...filter,
          [Op.or]: [
            { batch: null },
            { batch: '' },
            { batch: batch || null },
          ],
        },
        order: [['startTime', 'ASC']],
      });

      for (const lecture of lectures) {
        results.push({
          date: dateStr,
          day: dayName,
          startTime: lecture.startTime,
          endTime: lecture.endTime,
          subjectCode: lecture.subjectCode,
          subjectName: lecture.subjectName,
          type: lecture.type,
          facultyShortCode: lecture.facultyShortCode,
          facultyFullName: lecture.facultyFullName,
          room: lecture.room,
        });
      }
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add timetable entry
// @route   POST /api/timetable
exports.addTimetableEntry = async (req, res) => {
  try {
    const entry = await Timetable.create(req.body);
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add multiple timetable entries
// @route   POST /api/timetable/bulk
exports.addBulkTimetable = async (req, res) => {
  try {
    const { entries } = req.body;
    if (!entries || !entries.length) {
      return res.status(400).json({ message: 'Entries are required' });
    }
    const created = await Timetable.bulkCreate(entries);
    res.status(201).json({ message: `${created.length} entries added`, entries: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update timetable entry
// @route   PUT /api/timetable/:id
exports.updateTimetableEntry = async (req, res) => {
  try {
    const entry = await Timetable.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    await entry.update(req.body);
    res.json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete timetable entry
// @route   DELETE /api/timetable/:id
exports.deleteTimetableEntry = async (req, res) => {
  try {
    const entry = await Timetable.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    await entry.destroy();
    res.json({ message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Replace timetable for a year/division (new semester)
// @route   POST /api/timetable/replace
exports.replaceTimetable = async (req, res) => {
  try {
    const { year, division, entries } = req.body;

    // Deactivate old entries
    await Timetable.update({ isActive: false }, { where: { year, division, isActive: true } });

    // Insert new entries
    const newEntries = entries.map(e => ({ ...e, year, division, isActive: true }));
    const created = await Timetable.bulkCreate(newEntries);

    res.json({ message: `Replaced timetable: ${created.length} new entries`, entries: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Upload timetable via CSV
// @route   POST /api/timetable/upload-csv
exports.uploadTimetableCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a CSV file' });
    }

    const entries = [];
    const stream = fs.createReadStream(req.file.path).pipe(csv());

    for await (const row of stream) {
      entries.push({
        year: row.year || 'TY',
        division: row.division || 'A',
        batch: row.batch || null,
        day: row.day,
        startTime: row.startTime || row.start_time,
        endTime: row.endTime || row.end_time,
        subjectCode: row.subjectCode || row.subject_code,
        subjectName: row.subjectName || row.subject_name,
        type: row.type || 'TH',
        facultyShortCode: row.facultyShortCode || row.faculty_short_code,
        facultyFullName: row.facultyFullName || row.faculty_full_name || '',
        room: row.room || '',
        semester: row.semester || 'VI',
        isActive: true,
      });
    }

    const created = await Timetable.bulkCreate(entries);
    fs.unlinkSync(req.file.path);

    res.json({ message: `${created.length} timetable entries uploaded`, entries: created });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
