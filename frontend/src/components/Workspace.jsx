import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { announcements, assignments, roleConfig, students, teachers } from "../data/schoolData";

const icons = ["+", "□", "◈", "♧", "◷", "▤", "!", "↗"];

function Avatar({ initials, tone = "teal" }) {
  return <span className={`avatar avatar-${tone}`}>{initials}</span>;
}

function Metric({ label, value, detail, trend, tone = "teal" }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className={`metric-mark mark-${tone}`}>↗</span></div>
      <strong>{value}</strong>
      <small><b className={trend?.startsWith("-") ? "down" : "up"}>{trend}</b> {detail}</small>
    </article>
  );
}

function Overview({ role }) {
  const isAdmin = role === "admin";
  const isTeacher = role === "teacher";
  const isParent = role === "parent";
  return (
    <>
      <div className="metric-grid">
        <Metric label={isAdmin ? "Total students" : isParent ? "Attendance rate" : "Active courses"} value={isAdmin ? "1,284" : isParent ? "94%" : isTeacher ? "4" : "6"} trend={isAdmin ? "+8.4%" : isParent ? "+2.1%" : "+1"} detail={isAdmin ? "from last term" : "this semester"} />
        <Metric label={isAdmin ? "Teaching staff" : isTeacher ? "Students assigned" : isParent ? "Assignments due" : "Assignments due"} value={isAdmin ? "86" : isTeacher ? "142" : "3"} trend={isAdmin ? "+4.2%" : "2 this week"} detail={isAdmin ? "from last term" : ""} tone="orange" />
        <Metric label={isAdmin ? "Present today" : "Next assessment"} value={isAdmin ? "96.8%" : isTeacher ? "28 Oct" : isParent ? "28 Oct" : "28 Oct"} trend={isAdmin ? "+1.6%" : "Data Systems"} detail={isAdmin ? "across all classes" : ""} tone="blue" />
        <Metric label={isAdmin ? "Open placements" : "Unread updates"} value={isAdmin ? "24" : isTeacher ? "5" : isParent ? "3" : "3"} trend={isAdmin ? "+6 this week" : "View inbox"} detail="" tone="plum" />
      </div>
      <div className="content-grid">
        <section className="panel attendance-panel">
          <div className="panel-heading"><div><p className="eyebrow">Attendance overview</p><h2>{isAdmin ? "A healthy semester" : isParent ? "Maya is on track" : "Weekly attendance"}</h2></div><button className="quiet-button">This week⌄</button></div>
          <div className="attendance-summary"><div className="donut"><span>{isAdmin ? "96.8" : "94"}<small>%</small></span></div><div><strong>{isAdmin ? "Excellent" : "Good standing"}</strong><p>Average attendance<br />across active classes</p></div></div>
          <div className="bars">{[82, 96, 91, 100, 88, 94, 97].map((height, index) => <div className="bar-item" key={index}><div className="bar-track"><i style={{ height: `${height}%` }} /></div><small>{["M", "T", "W", "T", "F", "S", "S"][index]}</small></div>)}</div>
        </section>
        <section className="panel announcements-panel"><div className="panel-heading"><div><p className="eyebrow">From your community</p><h2>Latest updates</h2></div><button className="text-button">View all →</button></div>{announcements.map((item) => <div className="announcement" key={item.title}><span className={`announcement-dot dot-${item.tone}`} /><div><strong>{item.title}</strong><p>{item.from} · {item.time}</p></div><span className="arrow">→</span></div>)}</section>
      </div>
      <div className="content-grid lower-grid">
        <section className="panel"><div className="panel-heading"><div><p className="eyebrow">Action needed</p><h2>{isTeacher ? "Your class activity" : "Upcoming assignments"}</h2></div><button className="text-button">See all →</button></div>{assignments.map((item) => <div className="assignment" key={item.title}><span className={`assignment-icon ${item.progress === 100 ? "done" : ""}`}>{item.progress === 100 ? "✓" : "◌"}</span><div className="assignment-body"><strong>{item.title}</strong><p>{item.subject} <span>·</span> Due {item.due}</p><div className="progress"><i style={{ width: `${item.progress}%` }} /></div></div><span className={`status status-${item.progress === 100 ? "done" : "open"}`}>{item.type}</span></div>)}</section>
        <section className="panel placement-panel"><p className="eyebrow">Career services</p><h2>Build your next chapter.</h2><p className="muted">The autumn placement fair is coming up. Meet 32 employers and find your fit.</p><button className="primary-button">Explore placements <span>→</span></button><div className="placement-meta"><span>24 open roles</span><span>28 Oct 2024</span></div></section>
      </div>
    </>
  );
}

function TableView({ role, section }) {
  if (section === "Teachers") return <section className="panel full-panel"><div className="panel-heading"><div><p className="eyebrow">Faculty directory</p><h2>Teaching staff</h2></div><button className="primary-button">+ Add teacher</button></div><div className="table-wrap"><table><thead><tr><th>Teacher</th><th>Specialism</th><th>Office</th><th>Actions</th></tr></thead><tbody>{teachers.map((teacher) => <tr key={teacher.name}><td><div className="person"><Avatar initials={teacher.initials} tone="orange" /><strong>{teacher.name}</strong></div></td><td>{teacher.subject}</td><td>{teacher.office}</td><td><button className="row-action">View profile</button></td></tr>)}</tbody></table></div></section>;
  return <section className="panel full-panel"><div className="panel-heading"><div><p className="eyebrow">{role === "admin" ? "Directory management" : "Your cohort"}</p><h2>{section === "Students" ? "All students" : section}</h2></div><div className="panel-actions"><button className="quiet-button">Filter⌄</button><button className="primary-button">+ Add {section === "Students" ? "student" : "record"}</button></div></div><div className="table-wrap"><table><thead><tr><th>Student</th><th>Programme</th><th>Attendance</th><th>Status</th><th>Actions</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><div className="person"><Avatar initials={student.initials} /><div><strong>{student.name}</strong><small>{student.id}</small></div></div></td><td>{student.className}</td><td><strong>{student.attendance}%</strong></td><td><span className={`pill ${student.status === "On track" ? "pill-green" : "pill-orange"}`}>{student.status}</span></td><td><button className="row-action">View record</button></td></tr>)}</tbody></table></div></section>;
}

export default function Workspace({ role }) {
  const config = roleConfig[role];
  const [section, setSection] = useState("Overview");
  const navigate = useNavigate();
  const content = section === "Overview" ? <Overview role={role} /> : section === "Students" || section === "Teachers" || section === "My classes" || section === "Student profile" ? <TableView role={role} section={section} /> : <Overview role={role} />;
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-symbol">S</span><span>scholar<span className="brand-dot">.</span></span></div><div className="role-label">{config.label}</div><nav>{config.nav.map((item, index) => <button className={section === item ? "nav-item active" : "nav-item"} onClick={() => setSection(item)} key={item}><span className="nav-icon">{icons[index % icons.length]}</span>{item}{item === "Announcements" && <span className="nav-badge">3</span>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><strong>Need a hand?</strong><p>Visit the support centre for help.</p><button>Open support →</button></div><button className="logout" onClick={() => navigate("/")}><span>↪</span> Sign out</button></div></aside>
    <main className="main-content"><header className="topbar"><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{section}</strong></div><div className="top-actions"><button className="icon-button" aria-label="Search">⌕</button><button className="icon-button notification" aria-label="Notifications">◔<i /></button><div className="profile"><Avatar initials={config.initials} tone={config.accent} /><div><strong>{config.greeting.split(", ")[1]}</strong><small>{config.label}</small></div><span>⌄</span></div></div></header><div className="page-content"><div className="page-intro"><div><p className="eyebrow">Tuesday, 22 October 2024</p><h1>{section === "Overview" ? "Your academic overview" : section}</h1><p className="intro-copy">{section === "Overview" ? "Everything important, in one calm place." : `Stay on top of ${section.toLowerCase()} and keep your community moving forward.`}</p></div><button className="outline-button">⌄ Export report</button></div>{content}</div></main>
  </div>;
}
