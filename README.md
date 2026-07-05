# EcoGrid AI: Smart Grid & Energy Optimization 🍃

EcoGrid is an intelligent energy management platform built for modern households. It leverages advanced OCR to extract data from utility bills (like KSEB) and uses machine learning predictive models (Scikit-Learn) to prevent bill shock and optimize power consumption.

## ✨ Core Features
- **Intelligent OCR**: Upload PDF or image versions of your energy bills to instantly extract consumption data.
- **Predictive Analytics**: Utilizes Scikit-learn Linear Regression on Pandas timeseries data to forecast next month's energy usage based on historic trends.
- **Dynamic Slab Shield**: Calculates tariff slabs and provides warnings if predicted consumption pushes you into a more expensive utility tier.
- **Sustainability Benchmark**: Generates an energy efficiency score relative to regional averages using Numpy calculations.
- **Data Visualization**: Generates dynamic charts using Matplotlib to visualize historical usage versus AI predictions.

## 🛠️ Tech Stack
- **Backend Core**: Python (`pandas`, `numpy`, `scikit-learn`, `matplotlib`)
- **Backend Server**: `FastAPI` + `Uvicorn`
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism & Responsive Design), JS (ES6+)

---

## 🚀 Getting Started

Follow these steps to set up and run the EcoGrid project locally on your machine.

### 1. Clone & Setup Repository
Ensure you have Python 3.9+ installed on your system.
Open your terminal/command prompt and navigate to the project root directory.

### 2. Install Backend Dependencies
It is recommended to run the backend inside a Python Virtual Environment.

**Create a virtual environment:**
```bash
python -m venv venv
```

**Activate the virtual environment:**
- On Windows:
  ```bash
  venv\Scripts\activate
  ```
- On macOS/Linux:
  ```bash
  source venv/bin/activate
  ```

**Install requirements:**
Navigate to the backend directory and install the necessary Python packages:
```bash
cd backend
pip install -r requirements.txt
```

---

## ⚡ Running the Application

The application consists of two parts: the FastAPI Backend and the Web Frontend. You need to run both simultaneously.

### Step 1: Start the Backend (FastAPI)
Open a terminal, activate your virtual environment, and navigate to the `backend` directory. Run the server using Uvicorn:

```bash
cd backend
uvicorn main:app --reload
```
*The backend API will start running at: `http://127.0.0.1:8000`*

### Step 2: Start the Frontend (Web Server)
Open a **new** separate terminal window, navigate to the `frontend` directory, and start a simple local server to serve the HTML/CSS/JS files.

```bash
cd frontend
python -m http.server 3000
```
*The frontend interface will now be accessible at: `http://localhost:3000`*

### Step 3: Use EcoGrid
1. Open your web browser and go to `http://localhost:3000` or `http://localhost:3000/index.html`.
2. Click on the **AI Dashboard** link.
3. Upload a sample Bill (Image/PDF).
4. Click **"Run AI Analysis"** to see the system extract the data, calculate trends via Pandas, predict future usage with Scikit-learn, and render Matplotlib charts!

## 📸 Note on OCR
*Currently, the backend simulates the OCR extraction process for demonstration purposes. In a full production environment, this integrates directly with tools like `pytesseract` or Cloud Vision APIs to read the text off the uploaded images.*
