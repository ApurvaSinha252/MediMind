
const mongoose = require('mongoose')

const medicineRecordSchema = new mongoose.Schema({
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  medicineName: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  scheduledDate: {
    type: String,
    required: true
  },
  scheduledTime: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['Pending', 'Taken', 'Missed'],
    default: 'Pending'
  },
  takenAt: {
    type: Date,
    default: null
  },
  recordType: {
    type: String,
    enum: ['Scheduled', 'As Needed'],
    default: 'Scheduled'
  }
}, {
  timestamps: true
})

module.exports = mongoose.model('MedicineRecord', medicineRecordSchema)
