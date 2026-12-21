function Sidebar({ activePage, setActivePage }) {
  const pages = [
    "Dashboard",
    "My Medicines",
    "Add Medicine",
    "Reminders",
    "History",
    "Caregivers"
  ]

  return (
    <aside className="sidebar">
      <h2>MediMind</h2>

      <nav>
        {pages.map((page) => (
          <a
            key={page}
            href="#"
            className={activePage === page ? "active" : ""}
            onClick={(e) => {
              e.preventDefault()
              setActivePage(page)
            }}
          >
            {page}
          </a>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
