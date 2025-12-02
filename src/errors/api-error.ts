// This class represents a standardized error object for our API.
// We will throw ApiError from services and controllers,
// and handle it in the global error middleware.
class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;

        // Fix the prototype chain for correct "instanceof ApiError" checks.
        Object.setPrototypeOf(this, ApiError.prototype);
    }

    // Helper for 400 Bad Request.
    static badRequest(message: string) {
        return new ApiError(message, 400);
    }

    // Helper for 401 Unauthorized.
    static unauthorized(message = 'Unauthorized') {
        return new ApiError(message, 401);
    }

    // Helper for 403 Forbidden.
    static forbidden(message = 'Forbidden') {
        return new ApiError(message, 403);
    }

    // Helper for 404 Not Found.
    static notFound(message = 'Not found') {
        return new ApiError(message, 404);
    }

    // Helper for 500 Internal Server Error.
    static internal(message = 'Internal server error') {
        return new ApiError(message, 500);
    }
}

export { ApiError };
