import axios from "axios";

const api = axios.create({
  baseURL: "https://expense-management-system-8fzz.onrender.com/api/v1",
});

export default api; 