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
  time: {
    type: String,
    required: true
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