const mongoose = require('mongoose')

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  scheduleType: {
    type: String,
    enum: ['Daily', 'Weekly', 'Interval', 'Specific Dates', 'As Needed'],
    required: true,
    default: 'Daily'
  },
  startDate: {
    type: String,
    default: null
  },
  endDate: {
    type: String,
    default: null
  },
  times: [{
    type: String
  }],
  scheduledDays: [{
    type: Number,
    min: 0,
    max: 6
  }],
  intervalDays: {
    type: Number,
    min: 1,
    default: null
  },
  scheduledDates: [{
    type: String
  }],
  instructions: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['Taken', 'Pending'],
    default: 'Pending'
  },
  takenAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
})

module.exports = mongoose.model('Medicine', medicineSchema)
