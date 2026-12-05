# CampusVoice — Institutional Grievance & Resolution Portal

**Submitted By:** Sameer Ansari  
**Course:** B.Tech CSE Core, Section A  
**Roll Number:** 2501010107  
**University:** K.R. Mangalam University, Gurugram  

---

## A. Problem Statement
- **Problem:** University grievance and issue handling often relies on scattered emails, manual forwarding, and disconnected status updates, leaving students without clear tracking and officers without centralized queues.
- **Target Users:** Students/Complainants, Department Officers, Administrators, and Public Visitors tracking ticket status.
- **Why Needed:** Centralizes complaint submission, departmental routing, real-time status/chat updates, and resolution analytics in one platform.

---

## B. Solution & Technology Stack
- **Solution:** A full-stack web application supporting role-based grievance lodging, file attachments, real-time ticket updates and chat via WebSockets, public status lookup, and resolution reporting.
- **Technology Stack:**
  - **Frontend:** React, Vite, Context API, CSS/UI components
  - **Backend:** Node.js, Express.js, Socket.IO, JWT authentication
  - **Database:** MongoDB with Mongoose models (`User`, `Department`, `Grievance`, `Notification`)

---

## C. How to Run the Application

### Prerequisites
- Node.js (v18+ / v20+) and npm
- MongoDB running locally or via Atlas URI
- Git

### Setup & Run Steps
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sameeranxari2005-hue/](https://github.com/sameeranxari2005-hue/)<your-repo-name>.git
   cd <your-repo-name>