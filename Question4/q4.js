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
//4.1
// We use a GET request to look up tickets by their category name (:type)
app.get("/tickets/category/:type", async (req, res) => {
  try {
    // 1. Grab the category name that the user typed into the URL bar
    const categoryType = req.params.type;
    
    // 2. Search the database for any tickets matching this category name.
    // The "i" option stands for "insensitive"—it means it treats "network" and "Network" exactly the same!
    const tickets = await Ticket.find({ 
      issueCategory: { $regex: new RegExp(`^${categoryType}$`, "i") } 
    });

    // 3. Send all the matching tickets we found back to the user as a JSON response
    res.json(tickets);
  } catch (error) {
    // If something breaks, send back a 500 error code with the problem details
    res.status(500).json({ error: error.message });
  }
});

//4.2
// We look up all tickets that are marked as high priority
app.get("/tickets/priority/high", async (req, res) => {
  try {
    // 1. Look inside the database and find all rows where priorityLevel is exactly "High"
    const highPriorityTickets = await Ticket.find({ priorityLevel: "High" });
    
    // 2. Send that filtered list of urgent tickets back to the user
    res.json(highPriorityTickets);
  } catch (error) {
    // Send an error message if the database fails to respond
    res.status(500).json({ error: error.message });
  }
});

//4.3
// We ask the server to give us a general summary dashboard of our database
app.get("/summary", async (req, res) => {
  try {
    // 1. Count the grand total of ALL tickets currently sitting in our database
    const totalTickets = await Ticket.countDocuments();
    
    // 2. Count how many individual tickets are marked as "High" priority
    const totalHigh = await Ticket.countDocuments({ priorityLevel: "High" });
    
    // 3. Count how many individual tickets are marked as "Medium" priority
    const totalMedium = await Ticket.countDocuments({ priorityLevel: "Medium" });
    
    // 4. Count how many individual tickets are marked as "Low" priority
    const totalLow = await Ticket.countDocuments({ priorityLevel: "Low" });

    // 5. Group all tickets by their category names and count them up to find the biggest one
    const categoryStats = await Ticket.aggregate([
      { $group: { _id: "$issueCategory", count: { $sum: 1 } } }, // Group them together and add 1 for each match
      { $sort: { count: -1 } }, // Sort the list from the highest count to the lowest count
      { $limit: 1 } // Grab only the very first one on the list (the biggest winner)
    ]);

    // 6. If we found a winner, save its name. If the database is empty, write "None".
    const mostCommonCategory = categoryStats.length > 0 ? categoryStats[0]._id : "None";

    // 7. Send the final compiled dashboard numbers back to the screen
    res.json({
      totalTickets,
      totalHigh,
      totalMedium,
      totalLow,
      mostCommonCategory
    });
  } catch (error) {
    // Return an error response if anything goes wrong inside our calculator logic
    res.status(500).json({ error: error.message });
  }
});

//4.4
//Network:
// Reasoning:The category Network appears 3 times in the list.
// All other categories appear only 1 time. 
// Since 3 is the highest number, Network is the most common.

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});