const Medicine = require('../models/Medicine')
const MedicineRecord = require('../models/MedicineRecord')

function getDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date)
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)

  return date.toISOString().slice(0, 10)
}

function isWithinRange(medicine, date) {
  if (medicine.startDate && date < medicine.startDate) return false
  if (medicine.endDate && date > medicine.endDate) return false
  return true
}

function isScheduled(medicine, date) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()

  switch (medicine.scheduleType) {
    case 'Daily':
      return true

    case 'Weekly':
      return medicine.scheduledDays.includes(day)

    case 'Interval': {
      if (!medicine.startDate || !medicine.intervalDays) return false

      const start = new Date(`${medicine.startDate}T00:00:00Z`)
      const current = new Date(`${date}T00:00:00Z`)
      const diff = Math.round((current - start) / 86400000)

      return diff >= 0 && diff % medicine.intervalDays === 0
    }

    case 'Specific Dates':
      return medicine.scheduledDates.includes(date)

    default:
      return false
  }
}

async function generateRecords(date = getDateString()) {
  const medicines = await Medicine.find({
    isActive: true,
    scheduleType: { $ne: 'As Needed' }
  })

  for (const medicine of medicines) {
    if (!isWithinRange(medicine, date)) continue
    if (!isScheduled(medicine, date)) continue

    for (const time of medicine.times) {
      await MedicineRecord.updateOne(
        {
          medicineId: medicine._id,
          scheduledDate: date,
          scheduledTime: time,
          recordType: 'Scheduled'
        },
        {
          $setOnInsert: {
            medicineId: medicine._id,
            medicineName: medicine.name,
            dosage: medicine.dosage,
            scheduledDate: date,
            scheduledTime: time,
            status: 'Pending',
            recordType: 'Scheduled'
          }
        },
        { upsert: true }
      )
    }
  }
}

async function markMissed(date) {
  await MedicineRecord.updateMany(
    {
      scheduledDate: date,
      status: 'Pending',
      recordType: 'Scheduled'
    },
    { $set: { status: 'Missed' } }
  )
}

async function catchUpSchedules() {
  const today = getDateString()

  const medicines = await Medicine.find({
    isActive: true,
    scheduleType: { $ne: 'As Needed' }
  })

  for (const medicine of medicines) {
    const firstDate = medicine.startDate ||
      getDateString(medicine.createdAt)

    let date = firstDate

    while (date < today) {
      if (isWithinRange(medicine, date) && isScheduled(medicine, date)) {
        for (const time of medicine.times) {
          await MedicineRecord.updateOne(
            {
              medicineId: medicine._id,
              scheduledDate: date,
              scheduledTime: time,
              recordType: 'Scheduled'
            },
            {
              $setOnInsert: {
                medicineId: medicine._id,
                medicineName: medicine.name,
                dosage: medicine.dosage,
                scheduledDate: date,
                scheduledTime: time,
                status: 'Pending',
                recordType: 'Scheduled'
              }
            },
            { upsert: true }
          )
        }
      }

      await MedicineRecord.updateMany(
        {
          medicineId: medicine._id,
          scheduledDate: date,
          status: 'Pending',
          recordType: 'Scheduled'
        },
        { $set: { status: 'Missed' } }
      )

      date = addDays(date, 1)
    }
  }

  await generateRecords(today)

  console.log('Schedule catch-up completed')
}

module.exports = {
  getDateString,
  addDays,
  generateRecords,
  markMissed,
  catchUpSchedules
}
