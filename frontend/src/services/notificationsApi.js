import api from './api';

const getNotifications = () => api.get('/notifications');
const createNotification = (payload) => api.post('/notifications', payload);

export default {
  getNotifications,
  createNotification,
};
