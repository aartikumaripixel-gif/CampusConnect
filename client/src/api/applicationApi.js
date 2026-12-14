import api from './axios';

export const applyForInternshipRequest = async (payload) => {
  const { data } = await api.post('/applications', payload);
  return data;
};

export const getMyApplicationsRequest = async () => {
  const { data } = await api.get('/applications/my');
  return data;
};

export const getAdminStatsRequest = async () => {
  const { data } = await api.get('/applications/admin/stats');
  return data;
};

export const getInternshipApplicantsRequest = async (internshipId, status = '') => {
  const params = status ? { status } : undefined;
  const { data } = await api.get(`/applications/internship/${internshipId}`, {
    params,
  });
  return data;
};

export const updateApplicationStatusRequest = async (applicationId, payload) => {
  const { data } = await api.patch(`/applications/${applicationId}/status`, payload);
  return data;
};
