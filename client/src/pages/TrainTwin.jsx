import { useState } from "react"
import { api } from "../api"
import React from "react"
import { ToastContainer, toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css'

export default function TrainTwin() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false) // new loading state
  const token = localStorage.getItem("token")
  const userId = localStorage.getItem("Id")

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file first")
      return
    }

    setLoading(true) // start loading
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("userId", userId)

      const res = await api.post("/api/train", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization" : `Bearer ${token}`
        }
      })

      console.log(res.data)
      toast.success("Training complete!")
    } catch (error) {
      console.error("Upload error:", error.response?.data || error.message)
      toast.error("Training failed. Check console.")
    } finally {
      setLoading(false) // stop loading
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-lg w-full">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-6">
          Train Your Twin
        </h2>
        <div className="flex flex-col items-center space-y-6">
          <input
            type="file"
            onChange={e => setFile(e.target.files[0])}
            className="w-full text-gray-700 px-4 py-2 border rounded-lg border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleUpload}
            disabled={loading} // disable while uploading
            className={`w-full py-3 rounded-lg font-semibold text-white transition duration-200
              ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                </svg>
                <span>Uploading...</span>
              </div>
            ) : (
              "Upload"
            )}
          </button>
        </div>
        {file && (
          <p className="mt-4 text-center text-gray-500">
            Selected file: <span className="font-medium">{file.name}</span>
          </p>
        )}
      </div>
    </div>
  )
}