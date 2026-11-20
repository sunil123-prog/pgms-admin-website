// src/services/authStorage.js

export const AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
  USER: "user",
};

// ======================================================
// NORMALIZE TOKEN
// ======================================================
const normalizeToken = (token) => {
  if (!token) {
    return null;
  }

  let cleanToken = token;

  try {
    const parsed = JSON.parse(token);

    if (typeof parsed === "string") {
      cleanToken = parsed;
    }
  } catch {
    // Already a normal string
  }

  cleanToken = String(cleanToken)
    .replace(/^Bearer\s+/i, "")
    .replace(/^["']|["']$/g, "")
    .trim();

  if (
    !cleanToken ||
    cleanToken === "null" ||
    cleanToken === "undefined"
  ) {
    return null;
  }

  return cleanToken;
};

// ======================================================
// SAVE LOGIN SESSION
// ======================================================
export const saveLoginSession = ({
  accessToken,
  refreshToken,
  user,
}) => {
  if (!accessToken) {
    throw new Error("Access token is missing");
  }

  localStorage.setItem(
    AUTH_STORAGE_KEYS.ACCESS_TOKEN,
    normalizeToken(accessToken),
  );

  // Keep old "token" key for compatibility
  localStorage.setItem(
    "token",
    normalizeToken(accessToken),
  );

  if (refreshToken) {
    localStorage.setItem(
      AUTH_STORAGE_KEYS.REFRESH_TOKEN,
      normalizeToken(refreshToken),
    );
  }

  if (user) {
    localStorage.setItem(
      AUTH_STORAGE_KEYS.USER,
      JSON.stringify(user),
    );
  }
};

// ======================================================
// GET ACCESS TOKEN
// ======================================================
export const getAccessToken = () => {
  const token =
    localStorage.getItem(
      AUTH_STORAGE_KEYS.ACCESS_TOKEN,
    ) ||
    localStorage.getItem("token");

  return normalizeToken(token);
};

// ======================================================
// GET REFRESH TOKEN
// ======================================================
export const getRefreshToken = () => {
  return normalizeToken(
    localStorage.getItem(
      AUTH_STORAGE_KEYS.REFRESH_TOKEN,
    ),
  );
};

// ======================================================
// GET USER
// ======================================================
export const getStoredUser = () => {
  try {
    const user = localStorage.getItem(
      AUTH_STORAGE_KEYS.USER,
    );

    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error(
      "Failed to parse stored user:",
      error,
    );

    return null;
  }
};

// ======================================================
// CHECK AUTH
// ======================================================
export const hasValidAccessToken = () => {
  return Boolean(getAccessToken());
};

// ======================================================
// CLEAR SESSION
// ======================================================
export const clearLoginSession = () => {
  localStorage.removeItem(
    AUTH_STORAGE_KEYS.ACCESS_TOKEN,
  );

  localStorage.removeItem("token");

  localStorage.removeItem(
    AUTH_STORAGE_KEYS.REFRESH_TOKEN,
  );

  localStorage.removeItem(
    AUTH_STORAGE_KEYS.USER,
  );
};