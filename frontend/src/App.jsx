
import { useState, useEffect } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import MedicineCard from './components/MedicineCard'

function App() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState("")
  const [dosage, setDosage] = useState("")
  const [time, setTime] = useState("")

  // Fetch medicines from MongoDB
  async function fetchMedicines() {
    try {
      const response = await fetch('http://localhost:5000/api/medicines')

      if (!response.ok) {
        throw new Error("Failed to fetch medicines")
      }

      const data = await response.json()
      setMedicines(data)

    } catch (error) {
      console.log(error)
      alert("Could not load medicines")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMedicines()
  }, [])

  // Mark medicine as taken
  async function markAsTaken(id) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/medicines/${id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: "Taken" })
        }
      )

      if (!response.ok) {
        throw new Error("Could not update medicine")
      }

      const updatedMedicine = await response.json()

      setMedicines((prev) =>
        prev.map((medicine) =>
          medicine._id === id ? updatedMedicine : medicine
        )
      )

    } catch (error) {
      console.log(error)
      alert("Could not update medicine")
    }
  }

  // Delete medicine
  async function deleteMedicine(id) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/medicines/${id}`,
        { method: 'DELETE' }
      )

      if (!response.ok) {
        throw new Error("Could not delete medicine")
      }

      setMedicines((prev) =>
        prev.filter((medicine) => medicine._id !== id)
      )

    } catch (error) {
      console.log(error)
      alert("Could not delete medicine")
    }
  }

  // Add medicine
  async function addMedicine(e) {
    e.preventDefault()

    if (!name.trim() || !dosage.trim() || !time.trim()) {
      alert("Please fill all fields")
      return
    }

    try {
      const response = await fetch(
        'http://localhost:5000/api/medicines',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            dosage,
            time,
            status: "Pending"
          })
        }
      )

      if (!response.ok) {
        throw new Error("Failed to add medicine")
      }

      const newMedicine = await response.json()

      setMedicines((prev) => [...prev, newMedicine])

      setName("")
      setDosage("")
      setTime("")

    } catch (error) {
      console.log(error)
      alert("Could not add medicine")
    }
  }

  const total = medicines.length

  const taken = medicines.filter(
    (medicine) => medicine.status === "Taken"
  ).length

  const pending = total - taken

  return (
    <div className="dashboard">

      <Sidebar />

      <main className="main-content">

        <header>
          <h1>Good Morning!</h1>
          <p>Here's your medication overview for today.</p>
        </header>

        <section className="stats">

          <StatCard
            title="Total Medicines"
            value={total}
            description="Scheduled today"
          />

          <StatCard
            title="Taken"
            value={taken}
            description="Completed today"
          />

          <StatCard
            title="Pending"
            value={pending}
            description="Still remaining"
          />

        </section>

        <section className="medicines">

          <h2>Today's Medicines</h2>

          <form onSubmit={addMedicine} className="medicine-form">

            <input
              type="text"
              placeholder="Medicine name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Dosage"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
            />

            <input
              type="text"
              placeholder="Schedule (e.g. After breakfast)"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />

            <button type="submit">Add Medicine</button>

          </form>

          {loading ? (
            <p>Loading medicines...</p>
          ) : medicines.length === 0 ? (
            <p>No medicines added yet.</p>
          ) : (
            medicines.map((medicine) => (
              <MedicineCard
                key={medicine._id}
                name={medicine.name}
                dosage={medicine.dosage}
                time={medicine.time}
                status={medicine.status}
                onMarkTaken={() => markAsTaken(medicine._id)}
                onDelete={() => deleteMedicine(medicine._id)}
              />
            ))
          )}

        </section>

      </main>

    </div>
  )
}

export default App
