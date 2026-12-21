function MedicineCard({
  name,
  dosage,
  time,
  status,
  onMarkTaken,
  onDelete,
  onEdit
}) {
  return (
    <div className="medicine-card">
      <div>
        <h3>{name}</h3>
        <p>{dosage}</p>
        <p>{time}</p>
      </div>

      <div className="medicine-actions">
        {status === "Taken" ? (
          <span className="taken">Taken</span>
        ) : (
          <button onClick={onMarkTaken}>
            Mark as Taken
          </button>
        )}

        <button onClick={onEdit}>Edit</button>

        <button className="delete-button" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  )
}

export default MedicineCard