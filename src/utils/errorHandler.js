/**
 * Centralized error handling utility for API responses
 *
 * Usage in components:
 *
 * import { handleApiError } from '@/utils/errorHandler'
 *
 * try {
 *   const response = await apiCall()
 *   // Handle success
 * } catch (error) {
 *   const errorMessages = handleApiError(error)
 *   // errorMessages is an array of formatted error strings
 *   validationErrors.value = errorMessages
 *
 *   // Or check specific error types
 *   if (isAuthError(error)) {
 *     // Redirect to login
 *   }
 * }
 */

/**
 * Handle API errors and format them for UI display
 * @param {Error} error - The error object from API call
 * @returns {Array} Array of error messages to display
 */
export function handleApiError(error) {
    console.error("API Error:", error);

    // Handle different error types
    if (error.response) {
        const status = error.response.status;
        const data = error.response.data;

        switch (status) {
            case 400:
                return handle400Error(data);

            case 401:
                return ["Authentication required. Please log in again."];

            case 403:
                return ["You do not have permission to perform this action."];

            case 404:
                return ["The requested resource was not found."];

            case 422:
                return handle422Error(data);

            case 429:
                return ["Too many requests. Please try again later."];

            case 500:
                return ["Internal server error. Please try again later."];

            case 501:
                return handle501Error(data);

            case 503:
                return [
                    "Service temporarily unavailable. Please try again later.",
                ];

            default:
                return [data?.message || `Server error (${status})`];
        }
    } else if (error.request) {
        // Network error
        return ["Network error. Please check your connection and try again."];
    } else {
        // Other error
        return [error.message || "An unexpected error occurred."];
    }
}

/**
 * Handle 400 Bad Request errors
 * @param {Object} data - Response data
 * @returns {Array} Error messages
 */
function handle400Error(data) {
    if (data?.message) {
        return [data.message];
    }
    return ["Bad request. Please check your input."];
}

/**
 * Handle 422 Validation errors
 * @param {Object} data - Response data
 * @returns {Array} Error messages
 */
function handle422Error(data) {
    const errors = [];

    if (data?.errors && typeof data.errors === "object") {
        // Handle field-specific validation errors
        Object.keys(data.errors).forEach((field) => {
            const fieldErrors = data.errors[field];
            if (Array.isArray(fieldErrors)) {
                fieldErrors.forEach((errorMsg) => {
                    errors.push(`${formatFieldName(field)}: ${errorMsg}`);
                });
            } else if (typeof fieldErrors === "string") {
                errors.push(`${formatFieldName(field)}: ${fieldErrors}`);
            }
        });
    } else if (data?.message) {
        errors.push(data.message);
    } else {
        errors.push("Validation failed. Please check your input.");
    }

    return errors;
}

/**
 * Handle 501 Not Implemented errors
 * @param {Object} data - Response data
 * @returns {Array} Error messages
 */
function handle501Error(data) {
    if (data?.message) {
        return [data.message];
    } else if (data?.result === false && data?.message) {
        return [data.message];
    }
    return ["Service not implemented. Please try again later."];
}

/**
 * Format field names for better readability
 * @param {string} field - Field name from API
 * @returns {string} Formatted field name
 */
function formatFieldName(field) {
    return field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}
