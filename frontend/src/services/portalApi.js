import api from "./api";

const getStudentPortal = () => api.get('/portal/student');
const searchStudent = (roll_number) => api.get('/portal/search-student', { params: { roll_number } });
const postAttendance = (payload) => api.post('/portal/attendance', payload);
const payFee = (feeId) => api.post(`/portal/student/fees/${feeId}/pay`);

export default {
  getStudentPortal,
  searchStudent,
  postAttendance,
  payFee,
};
