const BASE_URL = window.location.port === '5173' ? '/api' : '';

/**
 * Helper to get authorization headers
 */
const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('token');
  const headers = {};
  
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

/**
 * Handle API responses and catch errors
 */
const handleResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = 'Something went wrong';
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
    } catch (e) {
      // Handle non-JSON responses (like 404s from a static server on port 8000)
      if (response.status === 404) {
        errorMessage = `API Error 404 (Not Found): The backend API endpoint was not found. If port 8000 is occupied by a stale 'python -m http.server 8000', please kill it and run 'uvicorn app.main:app --reload'.`;
      } else {
        errorMessage = `Server Error (${response.status}): The backend returned an invalid or empty response. Please verify the backend server is running.`;
      }
    }
    throw new Error(errorMessage);
  }
  return response.json();
};

export const api = {
  // Authentication
  auth: {
    login: async (email, password) => {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password }),
      });
      return handleResponse(response);
    },
    register: async (name, email, password) => {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ name, email, password }),
      });
      return handleResponse(response);
    },
  },

  // Courses
  courses: {
    list: async () => {
      const response = await fetch(`${BASE_URL}/courses/`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
    create: async (name) => {
      const response = await fetch(`${BASE_URL}/courses/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ name }),
      });
      return handleResponse(response);
    },
  },

  // Students
  students: {
    list: async (courseId) => {
      const response = await fetch(`${BASE_URL}/students/course/${courseId}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
    enroll: async (name, rollNumber, courseId, photoFile) => {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('roll_number', rollNumber);
      formData.append('course_id', courseId);
      formData.append('photo', photoFile);

      const response = await fetch(`${BASE_URL}/students/enroll`, {
        method: 'POST',
        headers: getHeaders(true),
        body: formData,
      });
      return handleResponse(response);
    },
    delete: async (studentId) => {
      const response = await fetch(`${BASE_URL}/students/${studentId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Attendance
  attendance: {
    mark: async (courseId, photoBlob) => {
      const formData = new FormData();
      formData.append('course_id', courseId);
      formData.append('photo', photoBlob, 'class_capture.jpg');

      const response = await fetch(`${BASE_URL}/attendance/mark`, {
        method: 'POST',
        headers: getHeaders(true),
        body: formData,
      });
      return handleResponse(response);
    },
    history: async (courseId) => {
      const response = await fetch(`${BASE_URL}/attendance/${courseId}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },
};
