function MedicineCard({
  name,
  dosage,
  time,
  onDelete,
  onEdit
}) {
  return (
    <div className="medicine-card">
      <div className="medicine-info">
        <h3>{name}</h3>
        <p>{dosage}</p>
        <p>{time}</p>
      </div>

      <div className="medicine-actions">
        <button onClick={onEdit}>
          Edit
        </button>

        <button
          className="delete-button"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default MedicineCard
