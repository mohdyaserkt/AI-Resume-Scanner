import api from './axiosConfig'

export const resumeApi = {
   
  getJobRoles: () => api.get('/resume/job-roles'),
  
   
  uploadResume: (formData) => 
    api.post('/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  analyzeResume: (data) => api.post('/resume/analyze', data),
  
  quickAnalyze: (data) => api.post('/resume/quick-analyze', data),
  
   
  getScanHistory: (params = {}) => 
    api.get('/scans', { params }),
  
  getScanDetails: (id) => api.get(`/scans/${id}`),
  
  deleteScan: (id) => api.delete(`/scans/${id}`),
  
   
  healthCheck: () => api.get('/health'),
}