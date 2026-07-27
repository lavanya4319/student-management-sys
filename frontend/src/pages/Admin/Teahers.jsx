import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";
import { exportToExcel, exportToPdf } from "../../utils/exportUtils";

function Teachers(){
	const [summary, setSummary] = useState({ total: 0, gender: {male:0,female:0,unknown:0}, bySubject: {} });
	const [teachers, setTeachers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [creating, setCreating] = useState(false);
	const [form, setForm] = useState({ full_name:'', email:'', phone:'', gender:'', qualification:'', address:'', aadhaar:'', subject:'', experience:'' });

	useEffect(() => {
		const load = async () => {
			try {
				const res = await api.get('/teachers/summary');
				if (res.data && res.data.success) setSummary(res.data);
				const teachersRes = await api.get('/teachers');
				if (teachersRes.data && teachersRes.data.success) setTeachers(teachersRes.data.teachers || []);
			} catch (err) {
				console.error('Failed to load teachers summary', err);
			} finally { setLoading(false); }
		};
		load();
	}, []);

	const { total, gender, bySubject } = summary;

	const handleExportTeachers = () => {
		const headers = ["Name", "Email", "Phone", "Subject", "Gender"];
		const rows = teachers.map((t) => [
			t.full_name || t.name || "",
			t.email || t.user_email || "",
			t.phone || t.user_phone || "",
			t.subject || "",
			t.gender || "",
		]);
		exportToExcel("teachers.xls", headers, rows);
	};

	const handleExportTeachersPdf = () => {
		const headers = ["Name", "Email", "Phone", "Subject", "Gender"];
		const rows = teachers.map((t) => [
			t.full_name || t.name || "",
			t.email || t.user_email || "",
			t.phone || t.user_phone || "",
			t.subject || "",
			t.gender || "",
		]);
		exportToPdf("teachers.pdf", "Teacher List", headers, rows);
	};

	// helper to render simple bar chart for subjects
	const subjectEntries = Object.entries(bySubject || {});
	const maxCount = subjectEntries.reduce((m, [,c]) => Math.max(m,c), 1);

	return (
		<AdminLayout>
			<div className="panel">
				<div className="panel-heading">
					<h2>Teachers Management</h2>
					<div className="panel-actions">
					<button type="button" className="outline-button" onClick={handleExportTeachersPdf}>Export PDF</button>
					<button type="button" className="outline-button" onClick={handleExportTeachers}>Export Excel</button>
					<Link to="/admin/teachers/add" className="primary-button">Add Teacher</Link>
				</div>
</div>
				<div style={{ display: 'flex', gap: 18, marginTop: 12 }}>
					<div className="metric-card" style={{ padding: 16, minWidth: 180 }}>
						<div className="metric-top">
							<div className={`metric-mark mark-blue`}>T</div>
							<div style={{ fontSize: 12, color: "#9aa7a2" }}>Total Teachers</div>
						</div>
						<strong style={{ marginTop: 12 }}>{loading ? '...' : total}</strong>
						<small className="muted">All staff</small>
					</div>

					<div className="panel" style={{ flex: 1 }}>
						<div className="panel-heading">
							<h3>Gender Breakdown</h3>
						</div>
						<div style={{ display: 'flex', gap: 20, alignItems: 'center', padding: 12 }}>
							<div style={{ width: 120, height: 120, borderRadius: '50%', display: 'grid', placeItems: 'center', background: '#f6fbfb' }}>
								<div style={{ textAlign: 'center' }}>
									<div style={{ fontSize: 20, fontWeight: 700 }}>{loading ? '...' : `${gender.male + gender.female + gender.unknown}`}</div>
									<div style={{ fontSize: 12, color: '#6b7e79' }}>Total</div>
								</div>
							</div>
							<div style={{ flex: 1 }}>
								<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
									<div style={{ width: 12, height: 12, background: '#4f8ef7', borderRadius: 3 }} />
									<div>Male: {loading ? '...' : gender.male}</div>
								</div>
								<div style={{ height: 8, background: '#e6eefc', borderRadius: 6, marginTop: 6 }}>
									<div style={{ width: `${loading ? 0 : (gender.male/(Math.max(1,total))*100)}%`, height: 8, background: '#4f8ef7', borderRadius: 6 }} />
								</div>

								<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}>
									<div style={{ width: 12, height: 12, background: '#f56b6b', borderRadius: 3 }} />
									<div>Female: {loading ? '...' : gender.female}</div>
								</div>
								<div style={{ height: 8, background: '#fdecec', borderRadius: 6, marginTop: 6 }}>
									<div style={{ width: `${loading ? 0 : (gender.female/(Math.max(1,total))*100)}%`, height: 8, background: '#f56b6b', borderRadius: 6 }} />
								</div>

								<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}>
									<div style={{ width: 12, height: 12, background: '#b8c1bf', borderRadius: 3 }} />
									<div>Unknown: {loading ? '...' : gender.unknown}</div>
								</div>
								<div style={{ height: 8, background: '#f0f2f1', borderRadius: 6, marginTop: 6 }}>
									<div style={{ width: `${loading ? 0 : (gender.unknown/(Math.max(1,total))*100)}%`, height: 8, background: '#b8c1bf', borderRadius: 6 }} />
								</div>
							</div>
						</div>
					</div>
				</div>

				<div style={{ marginTop: 18 }} className="panel">
					<div className="panel-heading"><h3>Staff per Department (Subject)</h3></div>
					<div style={{ padding: 12 }}>
						{subjectEntries.length === 0 ? <div>No data</div> : (
							subjectEntries.map(([subject, count]) => (
								<div key={subject} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
									<div style={{ width: 160 }}>{subject}</div>
									<div style={{ flex: 1, height: 12, background: '#f1f5f3', borderRadius: 6 }}>
										<div style={{ width: `${Math.round((count/maxCount)*100)}%`, height: 12, background: '#45a86f', borderRadius: 6 }} />
									</div>
									<div style={{ width: 40, textAlign: 'right' }}>{count}</div>
								</div>
							))
						)}
					</div>
				</div>
			</div>



		</AdminLayout>
	);
}

export default Teachers;
