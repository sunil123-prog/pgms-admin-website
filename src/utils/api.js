export const getAuthConfig = () => {
  const storedToken = localStorage.getItem("token");

  if (!storedToken) {
    return {};
  }

  try {
    const parsedToken = JSON.parse(storedToken);
    const token =
      typeof parsedToken === "string"
        ? parsedToken
        : parsedToken?.token || parsedToken?.accessToken || "";

    if (!token) {
      return {};
    }

    return {
      headers: {
        Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}`,
      },
    };
  } catch {
    return {};
  }
};

export const extractApiArray = (value) => {
  const data =
    value?.content ||
    value?.data?.content ||
    value?.data ||
    value ||
    [];

  if (Array.isArray(data)) {
    return data;
  }

  return data && typeof data === "object" ? [data] : [];
};

export const getApiError = (error, fallback) => {
  const data = error?.response?.data;

  return data?.message || data?.error || data || fallback;
};
