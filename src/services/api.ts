import axios from 'axios';

// 🔁 IMPORTANT: अपना Google Apps Script URL यहाँ paste करें
const BASE_URL = 'https://script.google.com/macros/s/AKfycbweCIOuK6o-9DH5M4N4P5Wu_C4JR78BO00GwUj5sNiK2h7JyPoXeAtMgrVT3MWDmTXD/exec';

interface ApiResponse {
  status: string;
  message?: string;
  name?: string;
  role?: string;
  data?: any;
}

const apiCall = async (params: any): Promise<ApiResponse> => {
  try {
    const response = await axios.post(BASE_URL, params, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    return { status: 'error', message: 'Network error' };
  }
};

export const registerUser = async (mobile: string, name: string, password: string): Promise<ApiResponse> => {
  return await apiCall({
    action: 'register',
    mobile: mobile,
    name: name,
    password: password,
  });
};

export const loginUser = async (mobile: string, password: string): Promise<ApiResponse> => {
  return await apiCall({
    action: 'login',
    mobile: mobile,
    password: password,
  });
};

export const punchIn = async (mobile: string, inTime: string, lat: number, lng: number): Promise<ApiResponse> => {
  return await apiCall({
    action: 'attendance_in',
    mobile: mobile,
    inTime: inTime,
    lat: lat,
    lng: lng,
  });
};

export const punchOut = async (mobile: string, outTime: string): Promise<ApiResponse> => {
  return await apiCall({
    action: 'attendance_out',
    mobile: mobile,
    outTime: outTime,
  });
};

export const getAttendanceHistory = async (mobile: string): Promise<ApiResponse> => {
  try {
    const response = await axios.get(`${BASE_URL}?mobile=${mobile}`);
    return response.data;
  } catch (error) {
    console.error('History Error:', error);
    return { status: 'error', data: [] };
  }
};