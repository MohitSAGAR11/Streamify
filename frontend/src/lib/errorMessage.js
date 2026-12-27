/** What the API says went wrong, or a general text when it could not be reached. */
export const errorMessage = (error) =>
  error?.response?.data?.message ?? "Something went wrong. Please try again.";
