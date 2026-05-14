import axios from "axios";

const API = axios.create({
  baseURL: "https://ce.judge0.com",
});

export default API;