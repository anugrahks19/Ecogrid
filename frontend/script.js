document.addEventListener('DOMContentLoaded', () => {
    // --- File Drag/Drop handling ---
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('fileInput');
    const fileLabel = document.getElementById('fileLabel');
    const fileIcon = document.getElementById('fileIcon');

    // Prevent default behaviors for drag and drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(event => {
        dropArea.addEventListener(event, pEvent, false);
    });

    function pEvent(e) { e.preventDefault(); e.stopPropagation(); }

    ['dragenter', 'dragover'].forEach(event => {
        dropArea.addEventListener(event, () => dropArea.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(event => {
        dropArea.addEventListener(event, () => dropArea.classList.remove('dragover'), false);
    });

    dropArea.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length) {
            fileInput.files = files;
            updateUIFromFile();
        }
    });

    dropArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', updateUIFromFile);

    function updateUIFromFile() {
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            fileLabel.innerHTML = `<strong>${file.name}</strong>`;
            fileIcon.className = "fa-solid fa-file-invoice upload-icon";
            fileIcon.style.color = "var(--accent-1)";
        }
    }


    // --- Global Chart Instances ---
    let trendChartObj = null;
    let costChartObj = null;
    let doughnutChartObj = null;

    Chart.defaults.color = "#9ca3af";
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";


    // --- API and Visual Analysis Handling ---
    const analyzeBtn = document.getElementById('analyzeBtn');
    const statusMsg = document.getElementById('statusMessage');

    analyzeBtn.addEventListener('click', async () => {
        if (!fileInput.files.length) {
            statusMsg.innerHTML = '<span style="color:#ef4444;"><i class="fa-solid fa-triangle-exclamation"></i> Please upload a KSEB document first.</span>';
            return;
        }

        analyzeBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Processing OCR & Engines...';
        analyzeBtn.disabled = true;
        
        const dashboard = document.getElementById('dashboardContent');
        const overlay = document.getElementById('aiLoadingOverlay');
        
        // Show loading overlay
        overlay.classList.add('active');
        
        // Restart progress bar animation
        const progressFill = document.getElementById('progressFill');
        progressFill.style.animation = 'none';
        void progressFill.offsetWidth; // trigger reflow
        progressFill.style.animation = 'progressFillAnim 6s cubic-bezier(0.4, 0, 0.2, 1) forwards';

        const formData = new FormData();
        formData.append("file", fileInput.files[0]);

        try {
            const fetchPromise = fetch("http://127.0.0.1:8000/upload-bill/", {
                method: "POST",
                body: formData
            });

            // Force at least 6 seconds of loading time to show off the AI loading page
            const minWaitPromise = new Promise(resolve => setTimeout(resolve, 6000));
            const [response] = await Promise.all([fetchPromise, minWaitPromise]);

            if (!response.ok) throw new Error();

            const data = await response.json();

            overlay.classList.remove('active');
            dashboard.classList.remove('loading-state');
            dashboard.classList.add('active-state');

            // --- Section 1: Bill Extracted Details ---
            animateCountUp('valUnits', data.bill_details.units_consumed, 'kWh');
            animateCountUp('valAmount', data.bill_details.amount, '', '₹');
            document.getElementById('valConsumer').innerText = `Cons. No: ${data.bill_details.consumer_no}`;
            document.getElementById('valDue').innerText = `Due Date: ${data.bill_details.due_date}`;
            
            document.getElementById('valSlab').innerHTML = `<i class="fa-solid fa-bolt" style="margin-right:8px;"></i>${data.bill_details.slab} Slab`;
            document.getElementById('valSlab').style.color = data.bill_details.slab.includes("0-250") ? "#10b981" : "#f59e0b";

            // --- Section 2: Scikit-Learn Prediction & Score ---
            animateCountUp('valPredictedUnits', data.prediction.next_month_units, 'kWh');
            animateCountUp('valPredictedCost', data.prediction.next_month_cost);
            document.getElementById('valPredictionReason').innerText = data.prediction.reason;
            
            document.getElementById('valScore').innerText = data.sustainability_score;
            setScoreRing(data.sustainability_score);

            // --- Section 3: AI Recommendations ---
            document.getElementById('valRecommendation').innerHTML = data.prediction.recommendation;

            // --- Section 4: Chart.js Live Graphs ---
            renderLiveCharts(data.chart_data, data.prediction);

            statusMsg.innerHTML = '<span style="color:#10b981;"><i class="fa-solid fa-circle-check"></i> Analysis Complete</span>';
            
        } catch (error) {
            overlay.classList.remove('active');
            statusMsg.innerHTML = '<span style="color:#ef4444;"><i class="fa-solid fa-plug-circle-xmark"></i> Cannot connect to AI backend API.</span>';
        } finally {
            analyzeBtn.innerHTML = '<i class="fa-solid fa-microchip"></i> Run AI Analysis';
            analyzeBtn.disabled = false;
        }
    });

    function setScoreRing(score) {
        const ring = document.getElementById('scoreCircle');
        let highlight = "var(--accent-1)"; 
        if (score < 50) highlight = "#ef4444"; 
        else if (score < 80) highlight = "#f59e0b"; 

        ring.style.background = `conic-gradient(${highlight} ${score}%, rgba(255,255,255,0.05) 0%)`;
        document.getElementById('valScore').style.color = highlight;
    }

    function animateCountUp(elementId, targetValue, suffix = '', prefix = '') {
        const el = document.getElementById(elementId);
        let start = 0;
        const duration = 1500;
        const frameRate = 30;
        const increment = targetValue / (duration / frameRate);
        const timer = setInterval(() => {
            start += increment;
            if (start >= targetValue) {
                clearInterval(timer);
                start = targetValue;
            }
            if(prefix === '₹') {
                el.innerHTML = `<span class="stat-unit" style="margin-right:-4px;">${prefix}</span>${Math.floor(start)}`;
            } else if (suffix === 'kWh') {
                el.innerHTML = `${Math.floor(start)} <span class="stat-unit" style="color:var(--accent-1); opacity:0.8;">${suffix}</span>`;
            } else {
                el.innerHTML = `${Math.floor(start)}`;
            }
        }, frameRate);
    }

    function renderLiveCharts(history, prediction) {
        // Prepare arrays
        const labels = [...history.labels, "Next (Pred)"];
        const unitsData = [...history.units, prediction.next_month_units];
        const costData = [...history.costs, prediction.next_month_cost];

        // Ensure Destruction of previous instances to prevent canvas overlay glitches
        if(trendChartObj) trendChartObj.destroy();
        if(costChartObj) costChartObj.destroy();
        if(doughnutChartObj) doughnutChartObj.destroy();

        // 1. Line Chart (Trend)
        const ctxTrend = document.getElementById('trendChart').getContext('2d');
        
        let gradientLine = ctxTrend.createLinearGradient(0, 0, 0, 400);
        gradientLine.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
        gradientLine.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

        trendChartObj = new Chart(ctxTrend, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Units (kWh)',
                    data: unitsData,
                    borderColor: '#10b981',
                    backgroundColor: gradientLine,
                    borderWidth: 3,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#10b981',
                    pointRadius: 4,
                    fill: true,
                    tension: 0.4,
                    segment: {
                        borderDash: ctx => ctx.p1DataIndex === unitsData.length - 1 ? [6, 6] : undefined,
                        borderColor: ctx => ctx.p1DataIndex === unitsData.length - 1 ? '#f59e0b' : '#10b981',
                    }
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { grid: { color: 'rgba(255,255,255,0.05)' } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: false }
                },
                animation: {
                    y: { duration: 2000, easing: 'easeOutBounce' }
                }
            }
        });

        // 2. Bar Chart (Costs)
        const ctxCost = document.getElementById('costBarChart').getContext('2d');
        costChartObj = new Chart(ctxCost, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Cost (₹)',
                    data: costData,
                    backgroundColor: costData.map((_, i) => i === costData.length -1 ? '#f59e0b' : '#3b82f6'),
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' } }
                },
                animation: {
                    delay: (context) => context.dataIndex * 100
                }
            }
        });

        // 3. Doughnut Chart (Breakdown)
        const ctxDoughnut = document.getElementById('usageDoughnutChart').getContext('2d');
        doughnutChartObj = new Chart(ctxDoughnut, {
            type: 'doughnut',
            data: {
                labels: ['Cooling (AC/Fan)', 'Heating (Geyser)', 'Lighting & Media', 'Kitchen App'],
                datasets: [{
                    data: [45, 20, 15, 20], // Simulated baseline
                    backgroundColor: ['#3b82f6', '#ef4444', '#f59e0b', '#10b981'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '75%',
                plugins: {
                    legend: { position: 'right', labels: { color: '#9ca3af', boxWidth: 12 } }
                },
                animation: { animateScale: true }
            }
        });
    }

});
