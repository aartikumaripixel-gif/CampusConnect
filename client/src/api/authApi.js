import api from './axios';

export const registerStudentRequest = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginUserRequest = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const loginAdminRequest = async (payload) => {
  const { data } = await api.post('/auth/admin/login', payload);
  return data;
};

export const getCurrentUserRequest = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const updateProfileRequest = async (payload) => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};
