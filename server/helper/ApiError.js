// Yhtenäinen virheluokka (Controller -> Error middleware)
class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}
export { ApiError };
