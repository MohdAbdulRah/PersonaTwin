require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")

const app = express()

app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
app.use("/api/auth", require("./routes/authRoutes"))
app.use("/api/train", require("./routes/trainRoutes"))
app.use("/api/chat", require("./routes/chatRoutes"))
app.use("/api/whatsapp", require("./routes/whatsappLinkRoute"));
app.use("/api/memory", require("./routes/memoryRoutes"))
app.use("/whatsapp", require("./routes/whatsappRoutes"));
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!" })
})

const port = process.env.PORT
app.listen(port, () => console.log(`Server running on ${port}`))