const express = require("express");
const mongoose = require("mongoose");
const app = express();

// Database Connection
mongoose.connect("mongodb://127.0.0.1:27017/helpdeskDB");

// Middleware to parse incoming data
app.use(express.json());

const mockTickets = [
  {
    ticketId: "T101",
    studentNumber: "221456789",
    fullName: "Lerato Mokoena",
    email: "lerato@uj.ac.za",
    issueCategory: "Network",
    priorityLevel: "High",
    description: "Cannot connect to campus WiFi from residence"
  },

  {
    ticketId: "T102",
    studentNumber: "22145",
    fullName: "Thabo N",
    email: "thabo@uj.ac.za",
    issueCategory: "Hardware",
    priorityLevel: "Medium",
    description: "Laptop problem"
  },

  {
    ticketId: "T103",
    studentNumber: "221987654",
    fullName: "",
    email: "amina@uj.ac.za",
    issueCategory: "Software",
    priorityLevel: "Urgent",
    description: "Need help installing required applications"
  },

  {
    ticketId: "T101",
    studentNumber: "220111222",
    fullName: "Sipho Dlamini",
    email: "sipho@uj.ac.za",
    issueCategory: "Login",
    priorityLevel: "Low",
    description: "Cannot access student portal after password reset"
  }
];

//Question 1.2
const ticketSchema = new mongoose.Schema({

  // This is the unique ticket number for each support ticket
  // No two tickets can have the same ticketId
  ticketId: {
    type: String,
    required: true,
    unique: true
  },

  // Student number must be entered
  // It must contain exactly 9 digits
  studentNumber: {
    type: String,
    required: true,
    match: /^\d{9}$/
  },

  // Stores the student's full name
  // The field cannot be left empty
  fullName: {
    type: String,
    required: true
  },

  // Stores the student's email address
  // The email must contain @ and .
  email: {
    type: String,
    required: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },

  // Stores the type of problem reported by the student
  // Only the listed categories are allowed
  issueCategory: {
    type: String,
    required: true,
    enum: ["Network", "Hardware", "Software", "Login"]
  },

  // Stores how important the ticket is
  // Only Low, Medium or High can be selected
  priorityLevel: {
    type: String,
    required: true,
    enum: ["Low", "Medium", "High"]
  },

  // Stores a description of the problem
  // The description must contain at least 10 characters
  description: {
    type: String,
    required: true,
    minlength: 10
  }

})

// Creates the Ticket model using the schema above
// This model will be used to add, update and retrieve tickets
const Ticket = mongoose.model("Ticket", ticketSchema)

//Question 1.3
// GET route used to retrieve all mock tickets
app.get("/mock/tickets", (req, res) => {

    // Return the mock ticket data in JSON format
    res.json(mockTickets);

});

/*1.1.Identify and explain any four faults or weaknesses in the starter code.
For each one state,the faulty line or logic,why it is incorrect,how it affects the API
At least one point must be a logic/validation weakness rather than a syntax issue.

For this line, that validates the student number,
studentNumber: { type: Number, minlength: 9 }
The minimun length does not work correctly on a Number Field, 
the API / schema may accept student numbers even those that do not contain the minimum length.

ticketId: { type: String, required: true }
the is no uniqueness for the ticketIds such as T101 which is duplicated
they can still be inserterd into the database and affect business rules.

email: { type: String, required: true }
The email has no format validation that ensures that the email contains the character "@"
so wether the email that is in the schema is valid or not it will be saved.

app.use(express.urlencoded())
starter code uses app.use(express.urlencoded()) instead of app.use(express.json()). 
Because it is missing the JSON parser middleware, JSON bodies sent from Postman cannot be parsed correctly by the backend server.

1.3
Method: GET
URL: http://localhost:3000/mock/tickets
Excpected response: The API should return all the mock tickets,
with the status code: 200 OK,

const mockTickets = [
  {
    ticketId: "T101",
    studentNumber: "221456789",
    fullName: "Lerato Mokoena",
    email: "lerato@uj.ac.za",
    issueCategory: "Network",
    priorityLevel: "High",
    description: "Cannot connect to campus WiFi from residence"
  },

  {
    ticketId: "T102",
    studentNumber: "22145",
    fullName: "Thabo N",
    email: "thabo@uj.ac.za",
    issueCategory: "Hardware",
    priorityLevel: "Medium",
    description: "Laptop problem"
  },

  {
    ticketId: "T103",
    studentNumber: "221987654",
    fullName: "",
    email: "amina@uj.ac.za",
    issueCategory: "Software",
    priorityLevel: "Urgent",
    description: "Need help installing required applications"
  },

  {
    ticketId: "T101",
    studentNumber: "220111222",
    fullName: "Sipho Dlamini",
    email: "sipho@uj.ac.za",
    issueCategory: "Login",
    priorityLevel: "Low",
    description: "Cannot access student portal after password reset"
  }
];*/

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

