import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomeRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) {
        navigate('/');
        return;
      }
      const user = JSON.parse(raw);
      const role = String(user.role || "").toLowerCase();
      switch (role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'teacher':
          navigate('/teacher/dashboard');
          break;
        case 'student':
          navigate('/student/dashboard');
          break;
        case 'parent':
          navigate('/parent/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (e) {
      navigate('/');
    }
  }, [navigate]);

  return null;
}
