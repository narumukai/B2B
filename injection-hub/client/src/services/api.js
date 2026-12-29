const BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");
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
  title, specs, brand = "", model = "", tonnage = "", city = "", state = "", pincode = "", photos = [], videos = [], sellerType = "", gstNumber = "", panNumber = "", panName = "", panDob = "", panConsent = false,
}, onProgress) {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("specs", JSON.stringify(specs));
  fd.append("brand", String(brand).trim());
  fd.append("model", String(model).trim());
  fd.append("tonnage", tonnage);
  fd.append("city", String(city).trim());
  fd.append("state", state);
  fd.append("pincode", pincode);
  fd.append("sellerType", sellerType);
  if (gstNumber) fd.append("gstNumber", gstNumber);
  if (panNumber) {
    fd.append("panNumber", panNumber);
    fd.append("panName", panName);
    fd.append("panDob", panDob);
    fd.append("panConsent", String(panConsent));
  }
  photos.forEach((f) => fd.append("photos", f));
  videos.forEach((f) => fd.append("videos", f));

  // fetch upload progress காட்டாது, அதனால் XMLHttpRequest
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE}/machines`);
    xhr.setRequestHeader("Authorization", authHeader().Authorization);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status === 401) localStorage.removeItem("authToken");
      if (xhr.status >= 200 && xhr.status < 300) return resolve(data);
      const err = new Error(data.message || "Something went wrong");
      err.status = xhr.status;
      reject(err);
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(fd);
  });
}

// buyer "Contact seller" அழுத்தும்போது
export const notifyView = (machineId) =>
  post(`/machines/${machineId}/view`, {}, authHeader());

// Admin
export const getPendingMachines = (key) =>
  request("/machines/pending", { headers: { "x-admin-key": key } });

export const approveMachine = (id, key, verified = false) =>
  request(`/machines/${id}/approve`, {
    method: "PATCH",
    headers: { "x-admin-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ verified }),
  });

export const deleteMachine = (id, key) =>
  request(`/machines/${id}`, { method: "DELETE", headers: { "x-admin-key": key } });
