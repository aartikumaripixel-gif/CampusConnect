import api from './axios';

export const getInternshipsRequest = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && String(value).trim() !== ''
    )
  );
  const { data } = await api.get('/internships', { params: cleanParams });
  return data;
};

export const getInternshipByIdRequest = async (id) => {
  const { data } = await api.get(`/internships/${id}`);
  return data;
};

export const createInternshipRequest = async (payload) => {
  const { data } = await api.post('/internships', payload);
  return data;
};

export const updateInternshipRequest = async (id, payload) => {
  const { data } = await api.put(`/internships/${id}`, payload);
  return data;
};

export const deleteInternshipRequest = async (id) => {
  const { data } = await api.delete(`/internships/${id}`);
  return data;
};
