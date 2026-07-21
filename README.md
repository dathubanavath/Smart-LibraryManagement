# Smart Library Management System (SLMS)

## Project Overview
A web-based Smart Library Management System built for college use.
Students can register, borrow books using codes, and track fines.
Admins can manage books, students, and borrowing records.

---

## Technologies Used

| Technology        | Purpose                          |
|-------------------|----------------------------------|
| HTML5             | Structure and layout             |
| CSS3              | Styling, animations, responsive  |
| JavaScript (ES6+) | Application logic, interactivity |
| Firebase Realtime Database | Cloud data storage      |
| Firebase Authentication | User login/register       |
| Netlify           | Hosting and deployment           |

---

## Project Structure

```
slms/
├── index.html              ← Main HTML page (entry point)
├── README.md               ← Project documentation
├── css/
│   └── styles.css          ← All styles, animations, responsive design
└── js/
    ├── firebase-config.js  ← Firebase setup and connection
    └── main.js             ← All application logic
```

---

## Features

### Student Portal
- Student Registration with Roll Number, Department, Year
- Secure Login system
- Dashboard showing borrowed books
- Borrow Code entry system
- Fine tracking (new students are exempt from fines)
- Due date reminders for overdue books

### Admin Portal
- Admin login (username: admin / password: admin123)
- Add / Remove books from library
- Generate Borrow Codes for students
- View all registered students (only real registrations shown)
- Track all borrowed books
- Fine management system
- Real-time statistics dashboard

---

## Firebase Database Structure

```
slms/
├── students/           ← Registered student profiles
├── books/              ← Library book catalog
├── borrowCodes/        ← Generated borrow codes
├── borrowRecords/      ← Active borrow records
└── bookAvailability/   ← Real-time book availability
```

---

## Business Logic

- **Borrow Period:** 14 days
- **Fine Rate:** ₹2 per day after due date
- **New Student Fine Exemption:** Students registered within 14 days are not charged fines
- **Borrow Code System:** Admin generates a code → student enters code to borrow book

---

## Deployment

- **Live URL:** https://lighthearted-starburst-b9da7c.netlify.app
- **Hosted on:** Netlify (free tier)
- **Database:** Firebase Realtime Database (Google Cloud)
- **Database URL:** https://smart-library-management-7a6db-default-rtdb.firebaseio.com

---

## How to Run Locally

1. Download/clone the project folder
2. Open `index.html` in any modern browser (Chrome recommended)
3. No server setup needed — runs directly in browser
4. Internet connection required for Firebase sync

---

## Team / Developer Info

- Project: Smart Library Management System
- Platform: Web Application
- Framework: Vanilla JS (no frameworks — pure HTML/CSS/JS)
