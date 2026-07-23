import { Navigate } from 'react-router-dom';

// usage: <ProtectedRoute roles={["admin"]} user={user}><AdminPage/></ProtectedRoute>
export default function ProtectedRoute({ roles = [], children }) {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return <Navigate to='/' replace />;
    const user = JSON.parse(raw);
    if (!roles.length) return children; // open to any authenticated user
    if (roles.includes(user.role)) return children;
    // not authorized for this route, go to role-specific home
    return <Navigate to='/home' replace />;
  } catch (e) {
    return <Navigate to='/' replace />;
  }
}
