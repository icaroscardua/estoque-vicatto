# Commercial Inventory & RBAC System 🍕

A production-deployed inventory tracking and access control web application built specifically to solve stock shrinkage, manual restocking logs, and operational visibility for **Vicatto Pizzeria**.

## 🎯 Business Problem & Solution
Small food service operations typically rely on spreadsheets or paper logs to track ingredient usage, leading to stock discrepancies and lack of accountability across shifts. 

This application centralizes inventory operations into a lightweight web interface with **Role-Based Access Control (RBAC)**:
- **Manager Profile:** Full CRUD permissions, stock replenishment (+), stock deduction (-), user registration, and automated PDF audit reports.
- **Staff / Kitchen Profile:** Restricted interface allowing only stock deductions (-) per sector, reducing accidental edits while maintaining a complete movement history.

## ✨ Key Features
- **Role-Based Authentication:** API-driven login flow with distinct permissions per operational sector.
- **Real-Time Audit Trail:** Tracks every stock addition and withdrawal with timestamps and user attribution.
- **Automated PDF Reporting:** Generates clean, downloadable PDF inventory and movement reports directly from the backend.
- **Single-Page Experience:** Dynamic screen transitions handled via vanilla JavaScript and REST endpoints.
- **Secure Configuration:** Environment-based secrets management using `.env`.

## 🛠️ Tech Stack
- **Backend:** Python 3, Flask
- **Database:** SQLite3 (`database.py` data layer)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Fetch API)
- **Reporting & Security:** PDF generation library, `python-dotenv`

## 📂 Project Structure
```text
├── static/            # Frontend styles (CSS) and client-side logic (JS)
├── templates/         # HTML views rendered by Flask
├── app.py             # Main Flask application, API routes, and PDF report endpoints
├── database.py        # SQLite3 connection and database queries
├── requirements.txt   # Python dependencies
└── .env.example       # Template for required environment variables
```


##🚀 Running Locally
1. Clone the repository:
```
Bash


git clone [https://github.com/icaroscardua/estoque-vicatto.git](https://github.com/icaroscardua/estoque-vicatto.git)
cd estoque-vicatto
```
2. Create and activate a virtual environment:
```
Bash


python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

```
3. Install dependencies:
```
Bash


pip install -r requirements.txt
```
4. Configure environment variables:
Copy .env.example to .env and fill in your local configuration:
```
Snippet de código


FLASK_SECRET_KEY=your_secret_key_here
DATABASE_URL=inventory.db
```
5. Run the application:
```
Bash


python app.py
```
