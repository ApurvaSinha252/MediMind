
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

  const [editingId, setEditingId] = useState(null)

  const [search, setSearch] = useState("")

  const [filter, setFilter] = useState("All")

  const [history, setHistory] = useState([])

  const [activePage, setActivePage] = useState("Dashboard")

  // Fetch medicines from MongoDB
  async function fetchMedicines() {
    try {
      const response = await fetch('http://localhost:5000/api/medicines')

      if (!response.ok) {
        throw new Error("Failed to fetch medicines")
      }

      const data = await response.json()
      setMedicines(data)

      setHistory(
        data.filter((medicine) => medicine.status === "Taken")
      )

    } catch (error) {
      console.log(error)
      alert("Could not load medicines")
    } finally {
      setLoading(false)
    }
  }

  async function fetchHistory() {
    try {
      const response = await fetch('http://localhost:5000/api/history')

      if (!response.ok) {
        throw new Error("Failed to fetch history")
      }

      const data = await response.json()
      setHistory(data)

    } catch (error) {
      console.log(error)
      alert("Could not load history")
    }
  }

  useEffect(() => {
    fetchMedicines()
    fetchHistory()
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

      await fetchHistory()

    } catch (error) {
      console.log(error)
      alert("Could not update medicine")
    }
  }


async function markAsPending(id) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/medicines/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: "Pending" })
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
    alert("Could not change medicine status")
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

  async function updateMedicine(e) {
  e.preventDefault()

  try {
    const response = await fetch(
      `http://localhost:5000/api/medicines/${editingId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          dosage,
          time
        })
      }
    )

    if (!response.ok) {
      throw new Error("Failed to update medicine")
    }

    const updatedMedicine = await response.json()

    setMedicines((prev) =>
      prev.map((medicine) =>
        medicine._id === editingId ? updatedMedicine : medicine
      )
    )

    setEditingId(null)
    setName("")
    setDosage("")
    setTime("")

  } catch (error) {
    console.log(error)
    alert("Could not update medicine")
  }
}

  const total = medicines.length

  const taken = medicines.filter(
    (medicine) => medicine.status === "Taken"
  ).length

  const pending = total - taken
  
  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch = medicine.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === "All" || medicine.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <div className="dashboard">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        {activePage === "Dashboard" && (
          <>
            <header>
              <h1>Good Morning!</h1>
              <p>Here's your medication overview for today.</p>
            </header>

            <section className="stats">
              <StatCard title="Total Medicines" value={total} description="Scheduled today" />
              <StatCard title="Taken" value={taken} description="Completed today" />
              <StatCard title="Pending" value={pending} description="Still remaining" />
            </section>

            <section className="medicines">
              <h2>Today's Medicines</h2>

              <input
                className="medicine-search"
                type="text"
                placeholder="Search medicines..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="filter-buttons">
                {["All", "Pending", "Taken"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={filter === item ? "active-filter" : ""}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <form
                onSubmit={editingId ? updateMedicine : addMedicine}
                className="medicine-form"
              >
                <input type="text" placeholder="Medicine name" value={name}
                  onChange={(e) => setName(e.target.value)} />

                <input type="text" placeholder="Dosage" value={dosage}
                  onChange={(e) => setDosage(e.target.value)} />

                <input type="text" placeholder="Schedule (e.g. After breakfast)" value={time}
                  onChange={(e) => setTime(e.target.value)} />

                <button type="submit">
                  {editingId ? "Update Medicine" : "Add Medicine"}
                </button>

                {editingId && (
                  <button type="button" onClick={() => {
                    setEditingId(null)
                    setName("")
                    setDosage("")
                    setTime("")
                  }}>
                    Cancel
                  </button>
                )}
              </form>

              {loading ? (
                <p>Loading medicines...</p>
              ) : medicines.length === 0 ? (
                <p>No medicines added yet.</p>
              ) : filteredMedicines.map((medicine) => (
                <MedicineCard
                  key={medicine._id}
                  name={medicine.name}
                  dosage={medicine.dosage}
                  time={medicine.time}
                  status={medicine.status}
                  takenAt={medicine.takenAt}
                  onMarkTaken={() => markAsTaken(medicine._id)}
                  onDelete={() => deleteMedicine(medicine._id)}
                  onEdit={() => {
                    setEditingId(medicine._id)
                    setName(medicine.name)
                    setDosage(medicine.dosage)
                    setTime(medicine.time)
                  }}
                  onMarkPending={() => markAsPending(medicine._id)}
                />
              ))}
            </section>
          </>
        )}

        {activePage === "History" && (
          <section className="history">
            <h1>Medicine History</h1>

            {history.length === 0 ? (
              <p>No completed medicines yet.</p>
            ) : (
              history.map((medicine) => (
                <div className="history-card" key={medicine._id}>
                  <h3>{medicine.medicineName}</h3>
                  <p>{medicine.dosage}</p>
                  <p>
                    Taken at: {new Date(medicine.takenAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </section>
        )}

      </main>
    </div>
  )
}

export default App
