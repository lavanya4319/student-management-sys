import api from './api';

const getPlacements = () => api.get('/placements');
const createPlacement = (payload) => api.post('/placements', payload);

export default {
  getPlacements,
  createPlacement,
};
