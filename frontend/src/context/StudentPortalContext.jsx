import React, { createContext, useContext, useEffect, useState } from "react";
import portalApi from "../services/portalApi";

const StudentPortalContext = createContext(null);

export const StudentPortalProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [fees, setFees] = useState([]);
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadPortal = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await portalApi.getStudentPortal();
      const data = res.data;

      setStudent(data.student || null);
      setMarks(data.marks || []);
      setAttendance(data.attendance || []);
      setNotifications(data.notifications || []);
      setRewards(data.rewards || []);
      setFees(data.fees || []);
      setResults(data.results || []);
      setProgress(data.progress || 0);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to load student portal", err);
      setError(err.response?.data?.message || "Unable to load student portal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
    const interval = setInterval(loadPortal, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <StudentPortalContext.Provider
      value={{
        student,
        marks,
        attendance,
        notifications,
        rewards,
        fees,
        results,
        progress,
        loading,
        error,
        lastUpdated,
        refreshPortal: loadPortal,
      }}
    >
      {children}
    </StudentPortalContext.Provider>
  );
};

export const useStudentPortal = () => {
  const context = useContext(StudentPortalContext);
  if (!context) {
    throw new Error("useStudentPortal must be used within a StudentPortalProvider");
  }
  return context;
};
