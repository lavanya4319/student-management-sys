import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import api from "../../services/api";

function Parents() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', address: '', aadhaar: '', children: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/parents');
        if (res.data && res.data.success) setParents(res.data.parents);
      } catch (err) { console.error('load parents', err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        aadhaar: form.aadhaar,
        children: form.children.split(',').map(s => s.trim()).filter(Boolean)
      };
      const res = await api.post('/parents', payload);
      if (res.data && res.data.success) {
        // reload
        const r2 = await api.get('/parents');
        if (r2.data && r2.data.success) setParents(r2.data.parents);
        setForm({ full_name: '', email: '', phone: '', address: '', aadhaar: '', children: '' });
        alert('Parent added' + (res.data.credentials ? ` — temp password: ${res.data.credentials.password}` : ''));
      } else {
        alert('Failed to add parent');
      }
    } catch (err) { console.error(err); alert('Error creating parent'); }
    finally { setCreating(false); }
  };

  return (
    <AdminLayout>
      <div className="page-intro">
        <div>
          <div className="eyebrow">Admin Portal</div>
          <h1>Parents</h1>
          <p className="intro-copy">List of parents and contact details.</p>
        </div>
      </div>

      <div className="two-column-equal" style={{ gap: 18 }}>
        <div style={{ flex: 1 }}>
          <div className="panel panel-equal">
            <div className="panel-heading"><h3>Parents</h3></div>
            <div style={{ padding: 12, flex: 1, display: 'flex', flexDirection: 'column' }}>
              {loading ? <div>Loading...</div> : (
                parents.length === 0 ? <div>No parents yet.</div> : (
                  <table className="table">
                    <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Children</th></tr></thead>
                    <tbody>
                      {parents.map(p => (
                        <tr key={p.id}>
                          <td>{p.full_name}</td>
                          <td>{p.email}</td>
                          <td>{p.phone}</td>
                          <td>{(p.children || []).map(c=>c.roll_no || c.id).join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              )}
            </div>
          </div>
        </div>

        <div style={{ width: 420 }}>
          <div className="panel panel-equal">
            <div className="panel-heading"><h3>Add Parent</h3></div>
            <div style={{ padding: 12, flex: 1, display: 'flex', flexDirection: 'column' }}>
              <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                <div className="form-row">
                  <label>Name</label>
                  <input value={form.full_name} onChange={e=>setForm({...form, full_name: e.target.value})} required />
                </div>
                <div className="form-row">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e=>setForm({...form, email: e.target.value})} required />
                </div>
                <div className="form-row">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} />
                </div>
                <div className="form-row">
                  <label>Address</label>
                  <input value={form.address} onChange={e=>setForm({...form, address: e.target.value})} />
                </div>
                <div className="form-row">
                  <label>Aadhaar</label>
                  <input value={form.aadhaar} onChange={e=>setForm({...form, aadhaar: e.target.value})} />
                </div>
                <div className="form-row">
                  <label>Children (roll numbers, comma separated)</label>
                  <input value={form.children} onChange={e=>setForm({...form, children: e.target.value})} placeholder="R001, R002" />
                </div>
                <div style={{ marginTop: 12 }}>
                  <button className="btn" type="submit" disabled={creating}>{creating ? 'Adding...' : 'Add Parent'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Parents;
