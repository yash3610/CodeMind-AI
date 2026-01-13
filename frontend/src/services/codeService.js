import api from './api';

// Generate code
export const generateCode = async (data) => {
  console.log('📤 codeService - Sending request to /code/generate');
  console.log('📤 codeService - Request data:', JSON.stringify(data, null, 2));
  
  const response = await api.post('/code/generate', data);
  
  console.log('📡 codeService - Response status:', response.status);
  console.log('📡 codeService - Response data:', JSON.stringify(response.data, null, 2));
  console.log('📡 codeService - Response. data.success:', response.data?. success);
  console.log('📡 codeService - Response.data.data:', response.data?.data);
  console.log('📡 codeService - Response.data.data.code length:', response.data?.data?.code?.length);
  
  return response.data;
};

// Fix code
export const fixCode = async (data) => {
  const response = await api.post('/code/fix', data);
  console.log('📡 Fix response:', response.data);
  return response.data;
};

// Explain code
export const explainCode = async (data) => {
  const response = await api.post('/code/explain', data);
  console.log('📡 Explain response:', response.data);
  return response.data;
};

// Optimize code
export const optimizeCode = async (data) => {
  const response = await api. post('/code/optimize', data);
  console.log('📡 Optimize response:', response.data);
  return response.data;
};

// Convert code
export const convertCode = async (data) => {
  const response = await api.post('/code/convert', data);
  console.log('📡 Convert response:', response. data);
  return response.data;
};