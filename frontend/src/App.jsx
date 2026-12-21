import { useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import MedicineCard from './components/MedicineCard'

function App() {

  const [medicines, setMedicines] = useState([
    {
      id: 1,
      name: "Medicine A",
      dosage: "As prescribed",
      time: "After breakfast",
      status: "Taken"
    },
    {
      id: 2,
      name: "Medicine B",
      dosage: "As prescribed",
      time: "After lunch",
      status: "Pending"
    },
    {
      id: 3,
      name: "Medicine C",
      dosage: "As prescribed",
      time: "After dinner",
      status: "Pending"
    }
  ])

  const [name, setName] = useState("")
  const [dosage, setDosage] = useState("")
  const [time, setTime] = useState("")

  function markAsTaken(id) {
    setMedicines(
      medicines.map((medicine) =>
        medicine.id === id
          ? { ...medicine, status: "Taken" }
          : medicine
      )
    )
  }

  function deleteMedicine(id) {
  setMedicines(
    medicines.filter((medicine) => medicine.id !== id)
  )
}

  function addMedicine(e) {
  e.preventDefault()

  if (!name || !dosage || !time) {
    alert("Please fill all fields")
    return
  }

  const newMedicine = {
    id: Date.now(),
    name: name,
    dosage: dosage,
    time: time,
    status: "Pending"
  }

  setMedicines([...medicines, newMedicine])

  setName("")
  setDosage("")
  setTime("")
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

          {medicines.map((medicine) => (
            <MedicineCard
              key={medicine.id}
              name={medicine.name}
              dosage={medicine.dosage}
              time={medicine.time}
              status={medicine.status}
              onMarkTaken={() => markAsTaken(medicine.id)}
              onDelete={() => deleteMedicine(medicine.id)}
            />
          ))}

        </section>

      </main>

    </div>
  )
}

export default App
