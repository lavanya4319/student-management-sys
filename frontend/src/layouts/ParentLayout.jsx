import Header from "../components/Header";
import { useNavigate } from "react-router-dom";

function ParentLayout({ children }) {
  const navigate = useNavigate();

  const menu = [
    { label: "Dashboard", icon: "🏠" },
    { label: "Students", icon: "🎒" },
    { label: "Meeting Requests", icon: "📅" },
    { label: "Messages", icon: "💬" },
  ];

  return (
    <div className="role-shell parent-shell">
      <Header />
      <div className="role-banner">
        <div className="page-shell">
          <div className="eyebrow">Parent Portal</div>
          <h1>Parent Home</h1>
          <p>Monitor your child's progress, attendance and updates.</p>
        </div>
      </div>
      <div className="parent-shell-main" style={{ display: 'flex', gap: 20, padding: '20px' }}>
        <aside style={{ 
          width: '200px', 
          backgroundColor: '#f5f5f5', 
          borderRadius: '8px', 
          padding: '16px',
          height: 'fit-content'
        }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {menu.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  if (item.label === "Dashboard") navigate('/parent/dashboard');
                  else if (item.label === "Students") navigate('/parent/students');
                  else if (item.label === "Meeting Requests") navigate('/parent/meeting-requests');
                }}
                style={{
                  padding: '10px 12px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderRadius: '4px',
                  transition: 'background-color 0.2s',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#e0e0e0'}
                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                <span style={{ marginRight: '8px' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>
        <div style={{ flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default ParentLayout;
