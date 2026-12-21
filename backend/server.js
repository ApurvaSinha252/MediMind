const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const Medicine = require('./models/Medicine')

const MedicineLog = require('./models/MedicineLog')

const app = express()

app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((error) => console.log(error))

// Get all medicines
app.get('/api/medicines', async (req, res) => {
  try {
    const medicines = await Medicine.find()
    res.json(medicines)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Add a medicine
app.post('/api/medicines', async (req, res) => {
  try {
    const medicine = new Medicine(req.body)
    const savedMedicine = await medicine.save()
    res.status(201).json(savedMedicine)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Update medicine
app.put('/api/medicines/:id', async (req, res) => {
  try {
    const updateData = { ...req.body }

    if (updateData.status === "Taken") {
      updateData.takenAt = new Date()
    }

    const medicine = await Medicine.findById(req.params.id)

    if (!medicine) {
    return res.status(404).json({ message: "Medicine not found" })
    }

    if (updateData.status === "Taken" && medicine.status !== "Taken") {
    await MedicineLog.create({
        medicineId: medicine._id,
        medicineName: medicine.name,
        dosage: medicine.dosage
    })
    }

    if (updateData.status === "Pending") {
      updateData.takenAt = null
    }

    const updatedMedicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      updateData,
      { returnDocument: 'after', runValidators: true }
    )

    if (!updatedMedicine) {
      return res.status(404).json({ message: "Medicine not found" })
    }

    res.json(updatedMedicine)

  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Delete medicine
app.delete('/api/medicines/:id', async (req, res) => {
  try {
    const deletedMedicine = await Medicine.findByIdAndDelete(req.params.id)
    if (!deletedMedicine) {
      return res.status(404).json({ message: "Medicine not found" })
    }
    res.json({ message: "Medicine deleted successfully" })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

app.get('/', (req, res) => {
  res.send("MediMind Backend Running")
})

const PORT = process.env.PORT || 5000

// Get medicine history
app.get('/api/history', async (req, res) => {
  try {
    const history = await MedicineLog.find().sort({ takenAt: -1 })
    res.json(history)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
