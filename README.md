<div align="center">

# EcoGrid AI — Smart Grid & Household Energy Optimization

*Intel AI Hackathon Project*

[![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-Linear_Regression-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![Pandas](https://img.shields.io/badge/Pandas_%26_NumPy-Analytics-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Matplotlib](https://img.shields.io/badge/Matplotlib-Visualizations-11557C?style=for-the-badge)](https://matplotlib.org/)

**Prevent utility bill shock by extracting household energy usage from electricity bills (e.g., KSEB), forecasting next-month consumption with Scikit-Learn, detecting tariff-slab jumps early via Dynamic Slab Shield, and benchmarking household sustainability.**

</div>

---

## Overview

**EcoGrid AI** is a full-stack smart-energy analytics web application built during the **Intel AI Hackathon**. Designed for everyday households facing steep tiered electricity tariffs (such as KSEB slabs), EcoGrid ingests uploaded utility bills (image or PDF), forecasts upcoming monthly kWh consumption using **Scikit-Learn Linear Regression**, alerts users before they cross into a higher pricing slab (**Dynamic Slab Shield**), computes a regional sustainability efficiency score, and renders comparative usage charts via **Matplotlib**.

---

## Problems Solved

| Household Energy Management Problem | How EcoGrid AI Solves It |
| :--- | :--- |
| **Unexpected "bill shock" from tiered utility slabs:** Crossing a utility kWh threshold by even a few units can spike the entire billing tier. | Implements **Dynamic Slab Shield** to calculate tariff slabs and warn households in advance when predicted usage approaches a more expensive tier. |
| **Manual tracking of paper/PDF electricity bills:** Homeowners rarely transcribe historical billing tables into spreadsheets. | Provides a streamlined bill upload workflow (Image/PDF) wired into an OCR-ready extraction pipeline (`pytesseract` / Pillow). |
| **No visibility into usage trends or peer efficiency:** Monthly bills show past totals without forecasting or context. | Runs **Pandas + Scikit-Learn** time-series regression to forecast next-month consumption, calculates a **NumPy Sustainability Benchmark** against regional averages, and plots historical vs. predicted curves with **Matplotlib**. |

---

## System Architecture

```mermaid
flowchart TD
    subgraph Frontend["Vanilla Web Dashboard (frontend/)"]
        LAND["Landing Page (index.html)"]
        DASH["AI Energy Dashboard (dashboard.html + styles.css + script.js)\nBill Upload, Slab Alerts, Efficiency Score & Charts"]
    end

    subgraph Backend["FastAPI Analytics Server (backend/)"]
        API["main.py (FastAPI + Uvicorn + python-multipart)"]
        ANALYZER["analyzer.py\nBill OCR Extraction → Pandas Time-Series →\nScikit-Learn Forecast + Dynamic Slab Shield + NumPy Benchmark"]
        VIZ["visualizer.py\nMatplotlib Historical vs. Forecast Chart Generator"]
    end

    Frontend <-->|"HTTP Multipart Upload & JSON / Chart Response"| API
    API --> ANALYZER --> VIZ
    VIZ --> API
```

---

## Bill-to-Forecast Data Flow

```mermaid
flowchart LR
    UP["1. User Uploads Utility Bill\n(Image / PDF)"] --> OCR["2. OCR Extraction\n(Simulated Demo / Pytesseract Hook)"]
    OCR --> TS["3. Pandas Time-Series\nPreprocessing"]
    TS --> ML["4. Scikit-Learn Linear Regression\nNext-Month kWh Forecast"]
    ML --> SLAB["5. Dynamic Slab Shield\n& Tariff Tier Warning"]
    ML --> BENCH["6. NumPy Sustainability\nEfficiency Benchmark"]
    SLAB & BENCH --> CHART["7. Matplotlib Chart\nRendered in Dashboard"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | Python 3.9+, FastAPI, Uvicorn, `python-multipart` |
| **Data & ML** | `pandas`, `numpy`, `scikit-learn` (Linear Regression), `matplotlib` |
| **OCR & Imaging** | `Pillow`, `pytesseract` (production OCR integration hook) |
| **Frontend** | Vanilla HTML5, CSS3 (glassmorphism & responsive layout), ES6+ JavaScript |

---

## Project Structure

```text
Ecogrid/
├── backend/
│   ├── main.py             # FastAPI server & API endpoints
│   ├── analyzer.py         # Bill parsing, Scikit-Learn forecasting, slab & benchmark logic
│   ├── visualizer.py       # Matplotlib chart generation
│   └── requirements.txt    # Python dependencies
└── frontend/
    ├── index.html          # Product landing page
    ├── dashboard.html      # Interactive AI Energy Dashboard
    ├── script.js           # Upload handling & API integration
    └── styles.css          # Responsive glassmorphism styling
```

---

## Getting Started

### Prerequisites
- **Python 3.9+**

### 1. Install Backend Dependencies

```bash
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

cd backend
pip install -r requirements.txt
```

### 2. Start the FastAPI Backend

```bash
cd backend
uvicorn main:app --reload
```
The API runs at `http://127.0.0.1:8000`.

### 3. Serve the Web Frontend (New Terminal)

```bash
cd frontend
python -m http.server 3000
```
Open `http://localhost:3000`, navigate to **AI Dashboard**, upload a sample bill (Image/PDF), and click **Run AI Analysis**.

---

## Note on OCR Mode

> Currently, the backend simulates OCR extraction for reliable hackathon demonstration without requiring local Tesseract system binaries. In production deployment, `analyzer.py` is structured to plug directly into `pytesseract` or a Cloud Vision API to parse raw uploaded utility bills.
