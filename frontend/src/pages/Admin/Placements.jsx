import React, { useEffect, useState, useRef } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import placementsApi from "../../services/placementsApi";

const statusLabels = {
  upcoming: { label: "Upcoming", className: "status status-upcoming" },
  ongoing: { label: "Ongoing", className: "status status-ongoing" },
  completed: { label: "Completed", className: "status status-completed" },
};

const statusOrder = ["all", "upcoming", "ongoing", "completed"];
const statusNames = {
  all: "All",
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  completed: "Completed",
};

const initialPlacement = {
  company_name: "",
  title: "",
  status: "upcoming",
  location: "",
  drive_date: "",
  description: "",
  roles: "",
  stipend: "",
  eligibility: "",
  contact: "",
};

function Placements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [newPlacement, setNewPlacement] = useState(initialPlacement);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const paginationRef = useRef(null);

  useEffect(() => {
    const loadPlacements = async () => {
      try {
        const res = await placementsApi.getPlacements();
        setPlacements(res.data.placements || []);
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || "Unable to load placements");
      } finally {
        setLoading(false);
      }
    };

    loadPlacements();
  }, []);

  const filteredPlacements = placements.filter((placement) => {
    const status = (placement.status || "upcoming").toLowerCase();
    return filter === "all" || status === filter;
  });

  const pageCount = Math.max(1, Math.ceil(filteredPlacements.length / itemsPerPage));
  const currentPlacements = filteredPlacements.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  useEffect(() => {
    if (paginationRef.current) {
      paginationRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage, filter]);

  const handleChange = (key) => (event) => {
    setNewPlacement((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!newPlacement.company_name || !newPlacement.title || !newPlacement.location || !newPlacement.description) {
      alert("Please fill in company, title, location, and description.");
      return;
    }

    try {
      setLoading(true);
      // sanitize and normalize payload
      const payload = {
        company_name: (newPlacement.company_name || "").trim(),
        title: (newPlacement.title || "").trim(),
        status: (newPlacement.status || "upcoming").toLowerCase(),
        location: (newPlacement.location || "").trim(),
        drive_date: newPlacement.drive_date ? new Date(newPlacement.drive_date).toISOString().slice(0,10) : null,
        description: (newPlacement.description || "").trim(),
        roles: (newPlacement.roles || "").trim() || null,
        stipend: (newPlacement.stipend || "").trim() || null,
        eligibility: (newPlacement.eligibility || "").trim() || null,
        contact: (newPlacement.contact || "").trim() || null,
      };

      const res = await placementsApi.createPlacement(payload);
      setPlacements((prev) => [res.data.placement, ...prev]);
      setNewPlacement(initialPlacement);
      setShowForm(false);
    } catch (err) {
      console.error('Create placement error:', err.response || err);
      const serverMsg = err.response?.data?.message;
      const serverDetail = err.response?.data?.detail;
      alert(serverMsg ? (serverDetail ? `${serverMsg}: ${serverDetail}` : serverMsg) : (err.message || "Unable to add placement"));
    } finally {
      setLoading(false);
    }
  };

  const renderPaginationButtons = () => {
    const pages = [];
    const maxButtons = 7;

    if (pageCount <= maxButtons) {
      for (let page = 1; page <= pageCount; page += 1) {
        pages.push(page);
      }
    } else {
      pages.push(1);

      const left = Math.max(2, currentPage - 1);
      const right = Math.min(pageCount - 1, currentPage + 1);

      if (left > 2) {
        pages.push("left-ellipsis");
      }

      for (let page = left; page <= right; page += 1) {
        pages.push(page);
      }

      if (right < pageCount - 1) {
        pages.push("right-ellipsis");
      }

      pages.push(pageCount);
    }

    return (
      <ul className="pagination pagination-top">
        <li className="pagination-item-wrapper">
          <button
            type="button"
            className={`pagination-item ${currentPage === 1 ? 'disabled' : ''}`}
            onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >Prev</button>
        </li>
        {pages.map((page, index) => (
          page === 'left-ellipsis' || page === 'right-ellipsis' ? (
            <li key={`${page}-${index}`} className="pagination-ellipsis">…</li>
          ) : (
            <li key={page} className="pagination-item-wrapper">
              <button
                type="button"
                className={`pagination-item ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            </li>
          )
        ))}
        <li className="pagination-item-wrapper">
          <button
            type="button"
            className={`pagination-item ${currentPage === pageCount ? 'disabled' : ''}`}
            onClick={() => currentPage < pageCount && setCurrentPage(currentPage + 1)}
            disabled={currentPage === pageCount}
          >Next</button>
        </li>
      </ul>
    );
  };

  const renderPlacement = (placement) => {
    const status = (placement.status || "upcoming").toLowerCase();
    const meta = statusLabels[status] || statusLabels.upcoming;
    return (
      <div className="placement-card" key={placement.id}>
        <div className="placement-card-header">
          <div>
            <h3>{placement.title}</h3>
            <p className="muted">{placement.company_name} • {placement.location}</p>
          </div>
          <span className={meta.className}>{meta.label}</span>
        </div>
        <p className="placement-description">{placement.description}</p>
        <div className="placement-meta-row">
          <div>
            <strong>Drive Date</strong>
            <p>{placement.drive_date ? new Date(placement.drive_date).toLocaleDateString() : "TBD"}</p>
          </div>
          <div>
            <strong>Roles</strong>
            <p>{placement.roles || "N/A"}</p>
          </div>
          <div>
            <strong>Stipend / CTC</strong>
            <p>{placement.stipend || "N/A"}</p>
          </div>
        </div>
        <div className="placement-meta-row">
          <div>
            <strong>Eligibility</strong>
            <p>{placement.eligibility || "N/A"}</p>
          </div>
          <div>
            <strong>Contact</strong>
            <p>{placement.contact || "N/A"}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="placements-page">
        <div className="page-intro">
          <div>
            <div className="eyebrow">Admin Portal</div>
            <h1>Placement Drives</h1>
            <p>Browse upcoming placements, current drives, and completed company hiring details.</p>
          </div>
        </div>

        <div className="placement-toolbar">
          <div className="filter-buttons">
            {statusOrder.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-pill ${filter === item ? 'active' : ''}`}
                onClick={() => setFilter(item)}
              >
                {statusNames[item]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="add-placement-button"
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? 'Hide form' : 'Add placement'}
          </button>
        </div>

        {!loading && pageCount > 1 && (
          <div className="placement-pagination-top-wrap" ref={paginationRef}>
            {renderPaginationButtons()}
          </div>
        )}

        {showForm && (
          <form className="placement-form" onSubmit={handleSubmit}>
            <div className="placement-form-row">
              <label>
                Company Name
                <input value={newPlacement.company_name} onChange={handleChange('company_name')} placeholder="Company name" />
              </label>
              <label>
                Title
                <input value={newPlacement.title} onChange={handleChange('title')} placeholder="Drive title" />
              </label>
            </div>
            <div className="placement-form-row">
              <label>
                Status
                <select value={newPlacement.status} onChange={handleChange('status')}>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </label>
              <label>
                Location
                <input value={newPlacement.location} onChange={handleChange('location')} placeholder="City" />
              </label>
            </div>
            <div className="placement-form-row">
              <label>
                Drive Date
                <input type="date" value={newPlacement.drive_date} onChange={handleChange('drive_date')} />
              </label>
              <label>
                Stipend / CTC
                <input value={newPlacement.stipend} onChange={handleChange('stipend')} placeholder="6 LPA, 20K / month" />
              </label>
            </div>
            <div className="placement-form-row full">
              <label>
                Description
                <textarea rows="3" value={newPlacement.description} onChange={handleChange('description')} placeholder="Describe the placement drive" />
              </label>
            </div>
            <div className="placement-form-row">
              <label>
                Roles
                <input value={newPlacement.roles} onChange={handleChange('roles')} placeholder="Software Engineer, Data Analyst" />
              </label>
              <label>
                Eligibility
                <input value={newPlacement.eligibility} onChange={handleChange('eligibility')} placeholder="Degree, year, percentage" />
              </label>
            </div>
            <div className="placement-form-row full">
              <label>
                Contact
                <input value={newPlacement.contact} onChange={handleChange('contact')} placeholder="email or phone" />
              </label>
            </div>
            <div className="placement-actions">
              <button type="button" className="quiet-button" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="primary-button">Save Placement</button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="panel">Loading placement drives...</div>
        ) : (
          <>
            <div className="placement-summary">
              <p className="placement-summary-text">Showing {filteredPlacements.length} placement{filteredPlacements.length === 1 ? '' : 's'}{filter !== 'all' ? ` (${statusNames[filter]})` : ''}.</p>
            </div>
            <div className="placements-grid">
              {currentPlacements.length ? currentPlacements.map(renderPlacement) : <p>No placements found.</p>}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

export default Placements;
