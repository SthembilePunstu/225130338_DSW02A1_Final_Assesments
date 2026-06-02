const express = require("express");
const mongoose = require("mongoose");
const app = express();

// Database Connection
mongoose.connect("mongodb://127.0.0.1:27017/helpdeskDB");

// Middleware to parse incoming data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// The array dataset your loop looks for
const mockTickets = [
  {
    ticketId: "T101",
    studentNumber: 221456789,
    fullName: "Lerato Mokoena",
    email: "lerato@uj.ac.za",
    issueCategory: "Network",
    priorityLevel: "High",
    description: "Cannot connect to campus WiFi from residence",
  },
  {
    ticketId: "T102",
    studentNumber: 22145,
    fullName: "Thabo N",
    email: "thabouj.ac.za",
    issueCategory: "Hardware",
    priorityLevel: "Medium",
    description: "Laptop problem",
  },
  {
    ticketId: "T103",
    studentNumber: 221987654,
    fullName: "",
    email: "amina@uj.ac.za",
    issueCategory: "Software",
    priorityLevel: "Urgent",
    description: "Need help installing required applications",
  },
  {
    ticketId: "T101",
    studentNumber: 220123456,
    fullName: "Sipho Dlamini",
    email: "sipho@uj.ac.za",
    issueCategory: "Login",
    priorityLevel: "Low",
    description: "Unable to log into student portal",
  },
];

// Schema and Model compilation so Ticket.findOne() works
const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true },
  studentNumber: { type: Number, required: true },
  fullName: { type: String },
  email: { type: String, required: true },
  issueCategory: { type: String, required: true },
  priorityLevel: { type: String },
  description: { type: String, required: true },
});

const Ticket = mongoose.model("Ticket", ticketSchema);

// Route used to import the mock ticket data
app.post("/import", async (req, res) => {
  // Variables used to keep count of records
  let totalProcessed = 0;
  let totalInserted = 0;
  let totalRejected = 0;

  // Loop through each ticket in the mock data array
  for (const ticket of mockTickets) {
    // Increase the number of processed records
    totalProcessed++;

    // Check if the ticket ID already exists in the database
    const exists = await Ticket.findOne({
      ticketId: ticket.ticketId,
    });

    // If ticket ID already exists, reject the record
    if (exists) {
      totalRejected++;
    } else {
      // Create a new ticket object
      const newTicket = new Ticket(ticket);

      // Check if the ticket passes all validation rules
      const error = newTicket.validateSync();

      // If validation fails, reject the ticket
      if (error) {
        totalRejected++;
      } else {
        // Save the valid ticket to the database
        await newTicket.save();

        // Increase inserted count
        totalInserted++;
      }
    }
  }

  // Return a summary of the import process
  res.json({
    totalProcessed,
    totalInserted,
    totalRejected,
  });
});

//Question 2.2
/*{
  "ticketId": "T101",
  "studentNumber": "221456789",
  "fullName": "Lerato Mokoena",
  "email": "lerato@uj.ac.za",
  "issueCategory": "Network",
  "priorityLevel": "High",
  "description": "Cannot connect to campus WiFi from residence"
}*/

//This JSON body will be inserted in the databsed
//Pass
//All the validation rules were met

/*{
  "ticketId": "T102",
  "studentNumber": "22145",
  "fullName": "Thabo N",
  "email": "thabo@uj.ac.za",
  "issueCategory": "Hardware",
  "priorityLevel": "Medium",
  "description": "Laptop problem"
}
//This JSON body will not be inserted in the database
//Fail
//All the validation rules were not met because the student number must contain exactly 9 digitd
//nothing more nothing less

{
  "ticketId": "T103",
  "studentNumber": "221987654",
  "fullName": "",
  "email": "amina@uj.ac.za",
  "issueCategory": "Software",
  "priorityLevel": "Urgent",
  "description": "Need help installing required applications"
}

/*This JSON body will not be inserted into the database,
Failed
Because it has not passed the validation rules
the fullname is empty and priority level must be low , medium or high , and not urgent
*/

/*{
  "ticketId": "T101",
  "studentNumber": "220111222",
  "fullName": "Sipho Dlamini",
  "email": "sipho@uj.ac.za",
  "issueCategory": "Login",
  "priorityLevel": "Low",
  "description": "Cannot access student portal after password reset"
}

/*This JSON body will not be inserted into the database,
Failed
Because it has not passed the validation rules
the is duplicated ticketId , because of T101 it already exists
*/

/*Final summary
{
  "totalProcessed": 4,
  "totalInserted": 1,
  "totalRejected": 3

Four records were processed.
One record passed all validation rules and was inserted.
Three records were rejected due to validation errors and duplicate ticket IDs.
The import summary shows 1 inserted and 3 rejected records.
}*/

//2.2
/*Record 1
| Validation Rule             | Result |
--------------------------- | ------ |
ticketId required     =>      Pass 
ticketId unique        =>     Pass 
studentNumber 9 digits   =>   Pass 
fullName not empty       =>   Pass 
email contains @     =>  Pass 
valid issueCategory     =>    Pass 
valid priorityLevel      =>  Pass 
description ≥ 10 characters => Pass 

Insertion status => Success
Final Outcome => Inserted
*/

/* Record 2

| Validation Rule             | Result |
| --------------------------- | ------ |
ticketId required         =>  Pass 
ticketId unique           =>  Pass   
studentNumber 9 digits   =>   Fail   
fullName not empty       =>  Pass   
email contains @ and .    =>  Pass   
valid issueCategory      =>   Pass   
valid priorityLevel      =>   Pass   
description ≥ 10 characters =>Pass   

Reason => studentNumber must contain exactly 9 digits
Insertion Status => Failed
Final Outcome => Rejected

*/

/* Record 3

| Validation Rule             | Result |
| --------------------------- | ------ |
| ticketId required           => Pass   
| ticketId unique             => Pass   
| studentNumber 9 digits      => Pass   
| fullName not empty          => Fail   
| email contains @ and .      => Pass   
| valid issueCategory         => Pass   
| valid priorityLevel         => Fail   
| description ≥ 10 characters => Pass   

Reasons =>
1. fullName must not be empty
2. priorityLevel must be Low, Medium or High

Insertion Status => Failed
Final Outcome => Rejected

/* Record 4

| Validation Rule             | Result |
| --------------------------- | ------ |
ticketId required           => Pass   
studentNumber 9 digits      => Pass   
fullName not empty          => Pass   
email contains @ and .      => Pass   
valid issueCategory         => Pass   
valid priorityLevel         => Pass   
description ≥ 10 characters => Pass   
 Duplicate Check             => Fail   

Reason => Duplicate ticketId (T101 already exists)
Insertion Status => Failed
Final Outcome => Rejected Duplicate
*/

/*{
  "totalProcessed": 4,// 4 records were processed
  "totalInserted": 1,// 1 record was successfully inserted
  "totalRejected": 3,// 3 records were rejected
  "rejectedTicketIds": [
    "T102",// T102 was rejected because the student number is not 9 digits
    "T103",// T103 was rejected because the full name is empty and priority is invalid
    "T101"// T101 was rejected because it is a duplicate ticket ID
  ],
  "reasons": {
    "T102": "studentNumber must contain exactly 9 digits",
    "T103": "fullName must not be empty, priorityLevel must be Low, Medium or High",
    "T101": "Duplicate ticketId"
  }
}*/

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
