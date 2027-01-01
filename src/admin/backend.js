import { auth } from "../config/firebaseApp";
import { API_URL } from "../config/apiUrl";

// FastAPI errors: `detail` is a message, or a list of validation errors
function errorMessage(body, status) {
  if (typeof body?.detail === "string") return body.detail;
  if (Array.isArray(body?.detail)) return body.detail.map((error) => `${error.loc?.at(-1)}: ${error.msg}`).join("; ");
  return `Request failed (${status})`;
}

// POSTs to one of majidev-backend's admin routes as the signed-in admin
export async function callBackend(path, payload) {
  const token = await auth.currentUser.getIdToken();
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(body, response.status));
  return body;
}
