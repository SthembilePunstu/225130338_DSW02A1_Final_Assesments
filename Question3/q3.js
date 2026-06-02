const express = require("express");
const mongoose = require("mongoose");
const app = express();

// Database Connection
mongoose.connect("mongodb://127.0.0.1:27017/helpdeskDB");

// Middleware to parse incoming data
app.use(express.json());

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  studentNumber: { type: String, required: true, match: /^\d{9}$/ },
  fullName: { type: String, required: true },
  email: { type: String, required: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  issueCategory: { type: String, required: true, enum: ["Network", "Hardware", "Software", "Login"] },
  priorityLevel: { type: String, required: true, enum: ["Low", "Medium", "High"] },
  description: { type: String, required: true, minlength: 10 }
});

//3.1
app.post("/tickets", async (req, res) => {
  try {
    const ticket = new Ticket(req.body)
    const savedTicket = await ticket.save()
    res.status(201).json(savedTicket)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})
//3.2
app.get("/tickets/:ticketId", async (req, res) => {
  try {
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId })
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" })
    }
    res.json(ticket)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
//3.3
app.put("/tickets/:ticketId", async (req, res) => {
  try {
    const allowedFields = ["issueCategory", "priorityLevel", "description"]
    const updateData = {}

    // Only pick allowed fields from the request body
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field]
      }
    }

    // Find the ticket first
    const ticket = await Ticket.findOne({ ticketId: req.params.ticketId })
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" })
    }

    // Apply allowed changes
    Object.assign(ticket, updateData)

    // Validate before saving (triggers schema validators)
    const validationError = ticket.validateSync()
    if (validationError) {
      const messages = Object.values(validationError.errors).map(e => e.message).join(", ")
      return res.status(400).json({ error: messages })
    }

    await ticket.save()
    res.json(ticket)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})


//3.4
app.delete("/tickets/:ticketId", async (req, res) => {
  try {
    const ticket = await Ticket.findOneAndDelete({ ticketId: req.params.ticketId })
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" })
    }
    res.json({ message: "Ticket deleted successfully", ticket })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
//3.5
/*{
  "issueCategory": "Printer",
  "priorityLevel": "Urgent",
  "description": "Help",
  "studentNumber": "999999999"
}*/

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
