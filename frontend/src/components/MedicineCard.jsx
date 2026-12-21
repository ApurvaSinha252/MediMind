
function MedicineCard({
  name,
  dosage,
  time,
  status,
  takenAt,
  onMarkTaken,
  onMarkPending,
  onDelete,
  onEdit
}) {
  function handleMarkPending() {
    const confirmed = window.confirm(
      "Are you sure you want to change this medicine's status to Pending?"
    )

    if (confirmed) {
      onMarkPending()
    }
  }

  return (
    <div className="medicine-card">
      <div>
        <h3>{name}</h3>
        <p>{dosage}</p>
        <p>{time}</p>

        {status === "Taken" && takenAt && (
          <p className="taken-time">
            Taken at: {new Date(takenAt).toLocaleString()}
          </p>
        )}
      </div>

      <div className="medicine-actions">
        {status === "Taken" ? (
          <>
            <span className="taken">Taken</span>
            <button onClick={handleMarkPending}>
              Mark as Pending
            </button>
          </>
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
