import axios from "axios"

export const api = axios.create({
  baseURL: "https://nontrailing-multiphase-lida.ngrok-free.dev"
})