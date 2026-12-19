function MedicineCard({ name, dosage, time, status }) {
  return (
    <div className="medicine-card">
      <div>
        <h3>{name}</h3>
        <p>{dosage}</p>
        <p>{time}</p>
      </div>

      <span className={status === "Taken" ? "taken" : "pending"}>
        {status}
      </span>
    </div>
  )
}

export default MedicineCard
