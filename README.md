
# PersonaTwin

PersonaTwin is a web-based AI system that creates a **digital communication twin** of a user by learning from their **exported WhatsApp chat history**. By uploading a `.txt` chat file, the system analyzes messaging patterns and trains an AI model to replicate the user's communication style.

Once trained, the AI twin can respond to conversations through the **web interface or directly via WhatsApp integration**.

---
## Features
- Train an AI persona using **WhatsApp exported `.txt` chats**
- Learns **tone, vocabulary, and response patterns**
- Chat with your AI twin on the **web interface**
- **WhatsApp Cloud API integration** for real-time messaging
- AI-powered responses using **LLM APIs**
- Secure authentication using **JWT**

---
## Project Structure
```
PersonaTwin
│
├── server        # Node.js backend
│   ├── controllers
│   ├── routes
│   ├── models
│   ├── middleware
│   └── server.js
│
├── client        # React + Vite frontend
│   ├── src
│   ├── components
│   ├── pages
│   └── main.jsx
│
└── README.md
```

---
## How It Works
### 1. Train the Persona
1. Export a WhatsApp chat
2. Upload the `.txt` file
3. The system analyzes tone, phrases, patterns, and behavior

### 2. Chat with the Twin
- Web Chat Interface
- WhatsApp Cloud API integration

---
## Tech Stack
### Frontend
- React
- Vite

### Backend
- Node.js
- Express.js

### AI APIs
- Gemini API
- Groq API

### Database
- MongoDB

### Authentication
- JWT

### Integrations
- WhatsApp Cloud API

---
## Installation
```
git clone https://github.com/MohdAbdulRah/PersonaTwin.git
cd PersonaTwin
```

## Backend Setup
```
cd server
npm install
```
Create `.env` file:
```
MONGO_URI=
GEMINI_API_KEY=
JWT_SECRET=
GROQ_API_KEY=
PORT=5000
WHATSAPP_VERIFY_TOKEN=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
```
Run backend:
```
npm run dev
```

## Frontend Setup
```
cd client
npm install
npm run dev
```

---
## Future Improvements
- Voice cloning
- Multi-person persona training
- Memory-enhanced conversations
- Mobile application

---
## License
MIT License
