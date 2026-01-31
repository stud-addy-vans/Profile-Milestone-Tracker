# Profile & Milestone Tracker (Client Utility)

A robust utility dashboard designed to manage user profiles, calculate precise time-based metrics, and perform comparative analysis between datasets. This project demonstrates proficiency in **JavaScript (ES6+)**, **DOM Manipulation**, and **Local Storage** data persistence.

## 🚀 Overview

This application goes beyond basic date calculation by introducing a **Profile Management System**. It allows users to create, store, and retrieve distinct user entities, simulating a mini-CRM (Customer Relationship Management) tool. It features a responsive UI with dark mode support and real-time comparative logic.

## 🔑 Key Features

* **User Profile Management:** Create, Read, and Delete (CRD) functionality for user profiles.
* **Data Persistence:** Utilizes the browser's **Local Storage API** to retain user data across sessions, ensuring no data loss on refresh.
* **Precision Metrics:** Calculates chronological data down to the second (Years, Months, Weeks, Days, Hours, Seconds).
* **Comparative Analysis:** Logic to compare two distinct profiles side-by-side to evaluate timeline differences.
* **Milestone Tracking:** Automated calculation of upcoming significant dates (e.g., next birthday, day of the week).
* **Responsive UI/UX:** Fully responsive design with a toggleable **Dark Mode** for enhanced accessibility.

## 🛠️ Technical Stack

* **Frontend:** HTML5, CSS3 (Flexbox/Grid), JavaScript (ES6+)
* **State Management:** Local Storage API for client-side data persistence.
* **Logic:** Javascript `Date` object manipulation and complex validation logic.

## 📂 How to Run

No backend setup is required. This is a static web application.

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/stud-addy-vans/Profile-Milestone-Tracker.git](https://github.com/stud-addy-vans/Profile-Milestone-Tracker.git)
    ```
2.  **Navigate to the project folder:**
    ```bash
    cd Profile-Milestone-Tracker
    ```
3.  **Launch:**
    Open the `index.html` file in any modern web browser (Chrome, Edge, Firefox).

## 🧠 Engineering Logic

This project was built to solve specific challenges in client-side logic:
* **State Management:** Handling the array of user objects and syncing them with Local Storage to ensure data integrity.
* **Time Logic:** Accounting for leap years and varying month lengths to ensure 100% mathematical accuracy in age calculation.
* **DOM Updates:** Efficiently rendering and re-rendering the profile list dynamically without requiring page reloads.

## 👤 Author

**Aditya Pratap Singh**
* [LinkedIn](https://www.linkedin.com/in/aditya-pratap-singh-306a792b5/)
* [GitHub](https://github.com/stud-addy-vans)

---
*Developed as a utility project to demonstrate frontend logic and data handling capabilities.*
