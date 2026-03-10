import React, { useState } from "react"
import { api } from "../api"

export default function LinkWhatsapp() {
  const [loading, setLoading] = useState(false)
  const [code, setCode] = useState("")
  const [number, setNumber] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const token = localStorage.getItem("token")

  const generateCode = async () => {
    setLoading(true)
    setError("")
    setSuccess("")
    setCode("")

    try {
      const res = await api.post(
        "/api/whatsapp/request-code",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setCode(res.data.code)
      setNumber(res.data.number)
      setSuccess("Code generated successfully!")
    } catch (err) {
      setError(err.response?.data?.msg || err.response?.data?.error || "Failed to generate code")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <h2>Link WhatsApp</h2>
      <p>Generate a code and send it to your WhatsApp bot number.</p>

      <button
        onClick={generateCode}
        disabled={loading}
        style={{
          padding: "10px 16px",
          backgroundColor: "#61dafb",
          border: "none",
          borderRadius: 6,
          cursor: "pointer"
        }}
      >
        {loading ? "Generating..." : "Generate Link Code"}
      </button>

      {code && (
        <div style={{ marginTop: 20, padding: 15, border: "1px solid #ccc", borderRadius: 8 }}>
          <strong>Your Code:</strong>
          <div style={{ fontSize: 22, marginTop: 8 }}>{code}</div>
          <div style={{ marginTop: 10 }}>
            Send this message on WhatsApp: {number}
            <div style={{ fontFamily: "monospace", marginTop: 6 }}>
              LINK {code}
            </div>
          </div>
        </div>
      )}

      {success && <p style={{ color: "green", marginTop: 12 }}>{success}</p>}
      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}
    </div>
  )
}