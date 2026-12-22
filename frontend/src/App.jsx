import { useState, useEffect } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import MedicineCard from './components/MedicineCard'

function App() {
  const [medicines, setMedicines] = useState([])
  const [todayRecords, setTodayRecords] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [activePage, setActivePage] = useState('Dashboard')

  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [times, setTimes] = useState([''])
  const [scheduleType, setScheduleType] = useState('Daily')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [scheduledDays, setScheduledDays] = useState([])
  const [intervalDays, setIntervalDays] = useState(2)
  const [scheduledDates, setScheduledDates] = useState([])
  const [dateToAdd, setDateToAdd] = useState('')
  const [instructions, setInstructions] = useState('')
  const [isActive, setIsActive] = useState(true)

  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  function getTodayDate() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date())
  }

  async function fetchMedicines() {
    try {
      const response = await fetch('https://medimind-backend-gc4h.onrender.com/api/medicines')
      if (!response.ok) throw new Error('Could not load medicines')

      setMedicines(await response.json())
    } catch (error) {
      console.error(error)
      alert('Could not load medicines')
    } finally {
      setLoading(false)
    }
  }

  async function fetchTodayRecords() {
    try {
      const response = await fetch(
        `https://medimind-backend-gc4h.onrender.com/api/records?date=${getTodayDate()}`
      )

      if (!response.ok) throw new Error("Could not load today's doses")

      setTodayRecords(await response.json())
    } catch (error) {
      console.error(error)
    }
  }

  async function fetchHistory() {
    try {
      const response = await fetch(
        'https://medimind-backend-gc4h.onrender.com/api/records/history'
      )

      if (!response.ok) throw new Error('Could not load history')

      setHistory(await response.json())
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchMedicines()
    fetchTodayRecords()
    fetchHistory()
  }, [])

  function resetForm() {
    setName('')
    setDosage('')
    setTimes([''])
    setScheduleType('Daily')
    setStartDate('')
    setEndDate('')
    setScheduledDays([])
    setIntervalDays(2)
    setScheduledDates([])
    setDateToAdd('')
    setInstructions('')
    setIsActive(true)
    setEditingId(null)
  }

  function handleTimeChange(index, value) {
    setTimes(prev =>
      prev.map((time, i) => i === index ? value : time)
    )
  }

  function addTimeField() {
    setTimes(prev => [...prev, ''])
  }

  function removeTimeField(index) {
    setTimes(prev => prev.filter((_, i) => i !== index))
  }

  function toggleDay(day) {
    setScheduledDays(prev =>
      prev.includes(day)
        ? prev.filter(item => item !== day)
        : [...prev, day].sort()
    )
  }

  function addSpecificDate() {
    if (!dateToAdd || scheduledDates.includes(dateToAdd)) return

    setScheduledDates(prev => [...prev, dateToAdd].sort())
    setDateToAdd('')
  }

  function removeSpecificDate(date) {
    setScheduledDates(prev => prev.filter(item => item !== date))
  }

  function getFormData() {
    return {
      name: name.trim(),
      dosage: dosage.trim(),
      scheduleType,
      startDate: startDate || null,
      endDate: endDate || null,
      times: scheduleType === 'As Needed'
        ? []
        : times.filter(time => time.trim()),
      scheduledDays: scheduleType === 'Weekly' ? scheduledDays : [],
      intervalDays: scheduleType === 'Interval'
        ? Number(intervalDays)
        : null,
      scheduledDates: scheduleType === 'Specific Dates'
        ? scheduledDates
        : [],
      instructions: instructions.trim(),
      isActive
    }
  }

  function validateForm() {
    if (!name.trim() || !dosage.trim()) {
      alert('Please enter medicine name and dosage.')
      return false
    }

    if (
      scheduleType !== 'As Needed' &&
      times.filter(time => time.trim()).length === 0
    ) {
      alert('Please add at least one scheduled time.')
      return false
    }

    if (scheduleType === 'Weekly' && scheduledDays.length === 0) {
      alert('Please select at least one weekday.')
      return false
    }

    if (
      scheduleType === 'Interval' &&
      (!startDate || !intervalDays || Number(intervalDays) < 1)
    ) {
      alert('Please enter a start date and valid interval.')
      return false
    }

    if (
      scheduleType === 'Specific Dates' &&
      scheduledDates.length === 0
    ) {
      alert('Please add at least one specific date.')
      return false
    }

    if (startDate && endDate && endDate < startDate) {
      alert('End date cannot be before start date.')
      return false
    }

    return true
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validateForm()) return

    const wasEditing = Boolean(editingId)

    try {
      const url = editingId
        ? `https://medimind-backend-gc4h.onrender.com/api/medicines/${editingId}`
        : 'https://medimind-backend-gc4h.onrender.com/api/medicines'

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getFormData())
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Could not save medicine')
      }

      await response.json()
      await Promise.all([
        fetchMedicines(),
        fetchTodayRecords()
      ])

      resetForm()
      setActivePage('My Medicines')

      alert(wasEditing ? 'Medicine updated!' : 'Medicine added!')
    } catch (error) {
      console.error(error)
      alert(error.message || 'Could not save medicine')
    }
  }

  function editMedicine(medicine) {
    setEditingId(medicine._id)
    setName(medicine.name)
    setDosage(medicine.dosage)
    setTimes(medicine.times?.length ? medicine.times : [''])
    setScheduleType(medicine.scheduleType || 'Daily')
    setStartDate(medicine.startDate || '')
    setEndDate(medicine.endDate || '')
    setScheduledDays(medicine.scheduledDays || [])
    setIntervalDays(medicine.intervalDays || 2)
    setScheduledDates(medicine.scheduledDates || [])
    setInstructions(medicine.instructions || '')
    setIsActive(medicine.isActive !== false)
    setActivePage('Add Medicine')
  }

  async function updateDose(recordId, status) {
    try {
      const response = await fetch(
        `https://medimind-backend-gc4h.onrender.com/api/records/${recordId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Could not update dose')
      }

      await Promise.all([
        fetchTodayRecords(),
        fetchHistory()
      ])
    } catch (error) {
      console.error(error)
      alert(error.message || 'Could not update dose')
    }
  }

  async function deleteMedicine(id) {
    if (!window.confirm('Are you sure you want to delete this medicine?')) {
      return
    }

    try {
      const response = await fetch(
        `https://medimind-backend-gc4h.onrender.com/api/medicines/${id}`,
        { method: 'DELETE' }
      )

      if (!response.ok) throw new Error('Could not delete medicine')

      await fetchMedicines()
      await fetchTodayRecords()
    } catch (error) {
      console.error(error)
      alert(error.message || 'Could not delete medicine')
    }
  }

  const total = medicines.length

  const taken = todayRecords.filter(
    record => record.status === 'Taken'
  ).length

  const pending = todayRecords.filter(
    record => record.status === 'Pending'
  ).length

  const missed = todayRecords.filter(
    record => record.status === 'Missed'
  ).length

  const filteredMedicines = medicines.filter(medicine => {
    const matchesSearch = medicine.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Active' && medicine.isActive !== false) ||
      (filter === 'Inactive' && medicine.isActive === false)

    return matchesSearch && matchesFilter
  })

  const weekdays = [
    { label: 'Sunday', value: 0 },
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 },
    { label: 'Saturday', value: 6 }
  ]

  return (
    <div className="dashboard">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        {activePage === 'Dashboard' && (
          <>
            <header className="dashboard-header">
              <h1>Good Morning!</h1>
              <p>Here's your medication overview.</p>
            </header>

            <section className="stats">
              <StatCard
                title="Total Medicines"
                value={total}
                description="Medicines added"
              />
              <StatCard
                title="Taken Today"
                value={taken}
                description="Completed doses"
              />
              <StatCard
                title="Pending Today"
                value={pending}
                description="Remaining doses"
              />
            </section>

            <section className="dashboard-medicines">
              <div className="section-heading">
                <div>
                  <h2>Today's Medicines</h2>
                  <p>Track each scheduled dose individually.</p>
                </div>

                <button
                  className="form-button"
                  onClick={() => {
                    resetForm()
                    setActivePage('Add Medicine')
                  }}
                >
                  + Add Medicine
                </button>
              </div>

              {loading ? (
                <p>Loading...</p>
              ) : todayRecords.length === 0 ? (
                <div className="empty-state">
                  <h3>
                    {medicines.length === 0
                      ? 'No medicines added yet'
                      : 'No doses scheduled for today'}
                  </h3>
                  <p>
                    {medicines.length === 0
                      ? 'Add your first medicine to organise your schedule.'
                      : 'Your saved medicines have no scheduled doses today.'}
                  </p>
                  <button
                    className="form-button"
                    onClick={() => {
                      resetForm()
                      setActivePage('Add Medicine')
                    }}
                  >
                    + Add Medicine
                  </button>
                </div>
              ) : (
                <div className="dashboard-medicine-list">
                  {todayRecords.map(record => (
                    <div className="dose-card" key={record._id}>
                      <div className="dose-info">
                        <h3>{record.medicineName}</h3>
                        <p>{record.dosage}</p>
                        <p>
                          Scheduled time: {record.scheduledTime || 'As Needed'}
                        </p>
                        {record.takenAt && (
                          <p>
                            Taken at: {new Date(record.takenAt).toLocaleTimeString()}
                          </p>
                        )}
                      </div>

                      <div className="dose-actions">
                        <span className={`dose-status ${record.status.toLowerCase()}`}>
                          {record.status}
                        </span>

                        {record.status === 'Pending' && (
                          <button
                            onClick={() => updateDose(record._id, 'Taken')}
                          >
                            Mark as Taken
                          </button>
                        )}

                        {record.status === 'Taken' && (
                          <button
                            onClick={() => updateDose(record._id, 'Pending')}
                          >
                            Undo Taken
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="missed-summary">
                Missed doses today: {missed}
              </p>
            </section>
          </>
        )}

        {activePage === 'My Medicines' && (
          <section className="medicines">
            <header>
              <h1>My Medicines</h1>
              <p>Manage your saved medicines.</p>
            </header>

            <button
              className="form-button"
              onClick={() => {
                resetForm()
                setActivePage('Add Medicine')
              }}
            >
              + Add New Medicine
            </button>

            <input
              className="medicine-search"
              placeholder="Search medicines..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <div className="filter-buttons">
              {['All', 'Active', 'Inactive'].map(item => (
                <button
                  key={item}
                  className={filter === item ? 'active-filter' : ''}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {loading ? (
              <p>Loading medicines...</p>
            ) : filteredMedicines.length === 0 ? (
              <p>No medicines found.</p>
            ) : (
              filteredMedicines.map(medicine => (
                <MedicineCard
                  key={medicine._id}
                  name={medicine.name}
                  dosage={medicine.dosage}
                  time={medicine.times?.join(', ') || 'As Needed'}
                  onEdit={() => editMedicine(medicine)}
                  onDelete={() => deleteMedicine(medicine._id)}
                />
              ))
            )}
          </section>
        )}

        {activePage === 'Add Medicine' && (
          <section className="add-medicine-page">
            <header>
              <h1>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</h1>
              <p>Enter medicine details and its verified schedule.</p>
            </header>

            <form onSubmit={handleSubmit} className="medicine-form">
              <div className="form-row">
                <label>
                  Medicine Name
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </label>

                <label>
                  Dosage
                  <input
                    value={dosage}
                    onChange={e => setDosage(e.target.value)}
                    required
                  />
                </label>
              </div>

              <label>
                Schedule Type
                <select
                  value={scheduleType}
                  onChange={e => setScheduleType(e.target.value)}
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Interval</option>
                  <option>Specific Dates</option>
                  <option>As Needed</option>
                </select>
              </label>

              {scheduleType !== 'As Needed' && (
                <div className="form-times">
                  <label>Scheduled Times</label>

                  {times.map((time, index) => (
                    <div className="time-input-row" key={index}>
                      <input
                        type="time"
                        value={time}
                        onChange={e => handleTimeChange(index, e.target.value)}
                        required
                      />

                      {times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTimeField(index)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}

                  <button type="button" onClick={addTimeField}>
                    + Add Another Time
                  </button>
                </div>
              )}

              {scheduleType === 'Weekly' && (
                <div className="form-checkboxes">
                  <p>Select weekdays</p>
                  {weekdays.map(day => (
                    <label key={day.value}>
                      <input
                        type="checkbox"
                        checked={scheduledDays.includes(day.value)}
                        onChange={() => toggleDay(day.value)}
                      />
                      {day.label}
                    </label>
                  ))}
                </div>
              )}

              {scheduleType === 'Interval' && (
                <label>
                  Repeat every how many days?
                  <input
                    type="number"
                    min="1"
                    value={intervalDays}
                    onChange={e => setIntervalDays(e.target.value)}
                  />
                </label>
              )}

              {scheduleType === 'Specific Dates' && (
                <div className="form-times">
                  <label>Specific Dates</label>
                  <div className="time-input-row">
                    <input
                      type="date"
                      value={dateToAdd}
                      onChange={e => setDateToAdd(e.target.value)}
                    />
                    <button type="button" onClick={addSpecificDate}>
                      Add Date
                    </button>
                  </div>

                  {scheduledDates.map(date => (
                    <div className="time-input-row" key={date}>
                      <span>{date}</span>
                      <button
                        type="button"
                        onClick={() => removeSpecificDate(date)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="form-row">
                <label>
                  Start Date
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                  />
                </label>

                <label>
                  End Date
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                  />
                </label>
              </div>

              <label>
                Instructions (Optional)
                <textarea
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                />
              </label>

              {editingId && (
                <label>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={e => setIsActive(e.target.checked)}
                  />
                  Medicine Active
                </label>
              )}

              <div className="form-actions">
                <button type="submit">
                  {editingId ? 'Update Medicine' : 'Save Medicine'}
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    resetForm()
                    setActivePage('My Medicines')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {activePage === 'History' && (
          <section className="history">
            <h1>Medicine History</h1>

            {history.length === 0 ? (
              <p>No completed doses yet.</p>
            ) : (
              history.map(record => (
                <div className="history-card" key={record._id}>
                  <h3>{record.medicineName}</h3>
                  <p>{record.dosage}</p>
                  <p>Scheduled date: {record.scheduledDate}</p>
                  <p>Scheduled time: {record.scheduledTime || 'As Needed'}</p>
                  <p>
                    Taken at: {record.takenAt
                      ? new Date(record.takenAt).toLocaleString()
                      : 'Unavailable'}
                  </p>
                </div>
              ))
            )}
          </section>
        )}

        {activePage === 'Reminders' && (
          <section>
            <h1>Reminders</h1>
            <p>Your reminders will appear here.</p>
          </section>
        )}

        {activePage === 'Caregivers' && (
          <section>
            <h1>Caregivers</h1>
            <p>Caregiver management will be available here.</p>
          </section>
        )}

      </main>
    </div>
  )
}

export default App
