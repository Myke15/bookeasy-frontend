/**
 * Central API service for making HTTP requests
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const API_TIMEOUT = import.meta.env.VITE_API_TIMEOUT || 10000;

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.timeout = API_TIMEOUT;
        this.appToken = import.meta.env.VITE_APP_TOKEN;
        
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: this.timeout,
            headers: this.getDefaultHeaders(),
        });
    }

    /**
     * Make a GET request
     * @param {string} endpoint - API endpoint
     * @param {object} params - Query parameters
     * @returns {Promise} Response data
     */
    async get(endpoint, params = {}) {
        try {
            const response = await this.client.get(endpoint, { params });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Make a POST request
     * @param {string} endpoint - API endpoint
     * @param {object|FormData} data - Request body (object for JSON, FormData for form data)
     * @returns {Promise} Response data
     */
    async post(endpoint, data = {}) {
        try {
            const response = await this.client.post(endpoint, data);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Handle axios errors
     * @param {object} error - Axios error
     * @returns {object} Formatted error
     */
    handleError(error) {
        if (error.response) {
            // Server responded with error status
            const customError = new Error(error.response.data?.message || `HTTP error! status: ${error.response.status}`);
            customError.response = {
                status: error.response.status,
                data: error.response.data,
            };
            return customError;
        } else if (error.request) {
            // Request was made but no response
            return new Error("Network error - no response received");
        } else {
            // Something else happened
            return new Error(error.message || "Request failed");
        }
    }

    /**
     * Get default headers
     * @returns {object} Headers object
     */
    getDefaultHeaders() {
        const headers = {
            "Content-Type": "application/json",
            Accept: "application/json",
        };

        // Add X-App-Token if available
        if (this.appToken) {
            headers["X-App-Token"] = this.appToken;
        }

        return headers;
    }

    /**
     * Get headers for form data requests
     * @returns {object} Headers object for form data
     */
    getFormHeaders() {
        const headers = {
            Accept: "application/json",
            "Content-Type": "application/json",
        };

        // Add X-App-Token if available
        if (this.appToken) {
            headers["X-App-Token"] = this.appToken;
        }

        return headers;
    }

    /**
     * Make the actual HTTP request
     * @param {string} url - Request URL
     * @param {object} options - Fetch options
     * @returns {Promise} Response data
     */
    async request(url, options) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(
                () => controller.abort(),
                this.timeout
            );

            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
            console.log(response);
            let data;
            try {
                
                data = await response.json();
            } catch (e) {
                data = { message: "Invalid response format" };
            }

            if (!response.ok) {
                const error = new Error(
                    data.message || `HTTP error! status: ${response.status}`
                );
                error.response = {
                    status: response.status,
                    data: data,
                };
                throw error;
            }

            return data;
        } catch (error) {
            if (error.name === "AbortError") {
                throw new Error("Request timeout");
            }
            throw error;
        }
    }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;

// Export specific API methods for working hours
export const workingHoursApi = {
    /**
     * Get working hours
     * @returns {Promise} Working hours data
     */
    getWorkingHours: () => apiService.get("/working-hour"),

    /**
     * Update working hours
     * @param {object} data - Working hours data
     * @returns {Promise} Response data
     */
    updateWorkingHours: (data) => apiService.post("/working-hour", data),
};

// Export specific API methods for bookings and slots
export const bookingApi = {
    /**
     * Get bookings data for slot indicators
     * @returns {Promise} Bookings data with dates and counts
     */
    getBookings: () => apiService.get("/booking"),

    /**
     * Get available and unavailable slots for a specific date
     * @param {string} date - Date in Y-m-d format
     * @returns {Promise} Slots data with available and not_available arrays
     */
    getSlotsForDate: (date) => apiService.get(`/slot?date=${date}`),

    /**
     * Create a new booking
     * @param {object} bookingData - Booking data
     * @returns {Promise} Booking response
     */
    createBooking: (bookingData) => apiService.post("/booking", bookingData),
};
