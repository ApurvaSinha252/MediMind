const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const Medicine = require('./models/Medicine')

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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
