const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = 'mongodb://127.0.0.1:27017/studentDB';

app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 0 },
  course: { type: String, required: true, trim: true },
  branch: { type: String, required: true, trim: true }
});

const Student = mongoose.model('Student', studentSchema, 'students');

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

app.post('/students', asyncHandler(async (req, res) => {
  const student = new Student(req.body);
  await student.save();
  res.status(201).json(student);
}));

app.get('/students', asyncHandler(async (_req, res) => {
  const students = await Student.find();
  res.status(200).json(students);
}));

app.put('/students/:id', asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  res.status(200).json(student);
}));

app.delete('/students/:id', asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  res.status(200).json({ message: 'Student deleted successfully', student });
}));

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  if (err instanceof mongoose.Error.ValidationError ||
      err instanceof mongoose.Error.CastError ||
      err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

if (require.main === module) {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB');
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exitCode = 1;
    });
}

module.exports = app;