const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const FILE_BASE = BASE.replace(/\/api\/?$/, ""); // http://localhost:5000

const authHeader = () => ({
  Authorization: "Bearer " + localStorage.getItem("authToken"),
});

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json();
  if (res.status === 401) localStorage.removeItem("authToken");
  if (!res.ok) {
    const err = new Error(data.message || "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}

const post = (path, body, headers = {}) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

export const sendOtp = (phone, role) => post("/auth/send-otp", { phone, role });
export const verifyOtp = (phone, otp) => post("/auth/verify-otp", { phone, otp });

// public – login தேவையில்லை; admin approve செய்தவை மட்டும்
export const getApprovedMachines = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
  const qs = new URLSearchParams(clean).toString();
  return request(`/machines${qs ? "?" + qs : ""}`);
};

// seller – token header உடன்; backend status = "pending" ஆக சேமிக்கும்
export function submitMachine({
    title, specs, brand = "", model = "", tonnage = "", photos = [], videos = [],
  year = "", price = "", location = "", condition = "",
}) {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("specs", JSON.stringify(specs));
  fd.append("brand", String(brand).trim());
  fd.append("model", String(model).trim());
  fd.append("tonnage", tonnage);
  photos.forEach((f) => fd.append("photos", f));
  videos.forEach((f) => fd.append("videos", f));

  return request("/machines", {
    method: "POST",
    headers: authHeader(), // Content-Type போடாதீங்க, browser தானே போடும்
    body: fd,
  });
}

// buyer "Contact seller" அழுத்தும்போது
export const notifyView = (machineId) =>
  post(`/machines/${machineId}/view`, {}, authHeader());