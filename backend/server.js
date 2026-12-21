const cron = require('node-cron')
const {
  getDateString,
  generateRecords,
  catchUpSchedules
} = require('./services/scheduleService')

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const Medicine = require('./models/Medicine')
const MedicineLog = require('./models/MedicineLog')
const MedicineRecord = require('./models/MedicineRecord')

const app = express()

app.use(cors())
app.use(express.json())

// MongoDB connection and daily schedule
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected')

    await catchUpSchedules()

    cron.schedule('0 0 * * *', async () => {
      try {
        await catchUpSchedules()
        console.log('Daily medicine records updated')
      } catch (error) {
        console.error('Schedule error:', error)
      }
    }, {
      timezone: 'Asia/Kolkata'
    })
  })
  .catch(error => console.log(error))


// GET all medicines
app.get('/api/medicines', async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ createdAt: -1 })
    res.json(medicines)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})


// ADD medicine
app.post('/api/medicines', async (req, res) => {
  try {
    const medicine = new Medicine(req.body)
    const savedMedicine = await medicine.save()

    await generateRecords(getDateString())

    res.status(201).json(savedMedicine)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})


// UPDATE medicine
app.put('/api/medicines/:id', async (req, res) => {
  try {
    const updateData = { ...req.body }

    const medicine = await Medicine.findById(req.params.id)

    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' })
    }

    // Preserve the existing medicine-level history behaviour
    if (updateData.status === 'Taken') {
      updateData.takenAt = new Date()

      if (medicine.status !== 'Taken') {
        await MedicineLog.create({
          medicineId: medicine._id,
          medicineName: medicine.name,
          dosage: medicine.dosage
        })
      }
    }

    if (updateData.status === 'Pending') {
      updateData.takenAt = null
    }

    const updatedMedicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      updateData,
      { returnDocument: 'after', runValidators: true }
    )

    // Generate today's records using the updated schedule
    await generateRecords(getDateString())

    res.json(updatedMedicine)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})


// DELETE medicine
app.delete('/api/medicines/:id', async (req, res) => {
  try {
    const deletedMedicine = await Medicine.findByIdAndDelete(req.params.id)

    if (!deletedMedicine) {
      return res.status(404).json({ message: 'Medicine not found' })
    }

    // Existing dose records are retained as historical records
    res.json({ message: 'Medicine deleted successfully' })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})


// GET legacy medicine history
app.get('/api/history', async (req, res) => {
  try {
    const history = await MedicineLog.find().sort({ takenAt: -1 })
    res.json(history)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})


// GET dose records
// Example: /api/records?date=2026-12-22
app.get('/api/records', async (req, res) => {
  try {
    const query = {}

    if (req.query.date) {
      query.scheduledDate = req.query.date
    }

    if (req.query.status) {
      query.status = req.query.status
    }

    const records = await MedicineRecord.find(query)
      .sort({ scheduledDate: 1, scheduledTime: 1 })

    res.json(records)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})


// CREATE a dose record
app.post('/api/records', async (req, res) => {
  try {
    const record = new MedicineRecord(req.body)
    const savedRecord = await record.save()

    res.status(201).json(savedRecord)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})


// UPDATE an individual dose
app.put('/api/records/:id', async (req, res) => {
  try {
    const { status } = req.body

    if (!['Pending', 'Taken', 'Missed'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid dose status'
      })
    }

    const updateData = {
      status,
      takenAt: status === 'Taken' ? new Date() : null
    }

    const updatedRecord = await MedicineRecord.findByIdAndUpdate(
      req.params.id,
      updateData,
      { returnDocument: 'after', runValidators: true }
    )

    if (!updatedRecord) {
      return res.status(404).json({ message: 'Dose record not found' })
    }

    res.json(updatedRecord)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})


// GET completed dose history
app.get('/api/records/history', async (req, res) => {
  try {
    const history = await MedicineRecord.find({
      status: 'Taken'
    }).sort({ takenAt: -1 })

    res.json(history)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})


// Home route
app.get('/', (req, res) => {
  res.send('MediMind Backend Running')
})


const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
