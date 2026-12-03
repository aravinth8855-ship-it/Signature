import axios from "axios";
import editorial from "../data/verifiedEditorial.json";
const sourceByTitle=new Map(editorial.map(r=>[r.title,r]));
function normalize(data){if(Array.isArray(data))return data.map(normalize);if(!data||typeof data!=="object")return data;if(data.items)return {...data,items:normalize(data.items)};if(Object.prototype.hasOwnProperty.call(data,"businessId")&&data.business===null){if(data.submittedBy)return {...data,business:{companyName:"Community member",industry:"Supplier Enquiry",location:data.location||"",slug:null}};const meta=sourceByTitle.get(data.title||data.name);return {...data,business:{companyName:meta?.source||"Signature",industry:meta?({investment:"Investment",exports:"Exports",textiles:"Textiles",technology:"Technology"}[meta.category]||"Business Strategy"):"Editorial",location:"Tamil Nadu",slug:null},editorial:meta};}return data;}


// The backend serves the API at :5000/api and static uploads at :5000/uploads.
// Override with REACT_APP_API_URL in a .env file when deploying.
export const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
export const FILES_BASE = process.env.REACT_APP_FILES_ORIGIN || API_BASE.replace(/\/api\/?$/, "");

const client = axios.create({ baseURL: API_BASE });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("vartha_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Every backend response is { success, message, data } (or { success:false, message, errors }).
// Unwrap here so the rest of the app just deals with `data`.
client.interceptors.response.use(
  (res) => normalize(res.data.data),
  (err) => {
    const payload = err.response && err.response.data;
    const message = (payload && payload.message) || err.message || "Something went wrong";
    const errors = payload && payload.errors;
    return Promise.reject({ message, errors, status: err.response && err.response.status });
  }
);

/** Resolves a path returned by the API (e.g. "/uploads/images/x.png") to a full URL. */
export function fileUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${FILES_BASE}${path}`;
}

export default client;
