function MedicineCard({ name, dosage, time, status, onMarkTaken }) {
  return (
    <div className="medicine-card">
      <div>
        <h3>{name}</h3>
        <p>{dosage}</p>
        <p>{time}</p>
      </div>

      <div>
        {status === "Taken" ? (
          <span className="taken">Taken</span>
        ) : (
          <button onClick={onMarkTaken}>
            Mark as Taken
          </button>
        )}
      </div>
    </div>
  )
}


export default MedicineCard
