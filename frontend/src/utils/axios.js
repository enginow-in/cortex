import axios from "axios";
import { appConfig } from "../config/appConfig.js";

const api =
axios.create({

 baseURL:
 appConfig.serverUrl,

 withCredentials:true

});

export default api;