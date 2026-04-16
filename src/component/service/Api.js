import axios from "axios";

const Api = axios.create({
    baseURL:"https://dbjson-55bh.onrender.com"
})

export default Api