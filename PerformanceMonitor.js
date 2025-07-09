class PerformanceMonitor {
  constructor(state) {
	this.state = state;
    this.data = {};
    this.enabled = true; 
  }

  start(name) {
    if (!this.enabled) return;
    this.data[name] = this.data[name] || {
      total: 0,
      count: 0,
      recent: [],
      recentMax: 10 
    };
    this.data[name].start = performance.now();
  }

  end(name) {
    if (!this.enabled) return;
    const entry = this.data[name];
    entry.total += performance.now() - entry.start;
    entry.count++;
    entry.recent.push(performance.now() - entry.start);
    if (entry.recent.length > entry.recentMax) {
      entry.recent.shift();
    }
  }

  getAverage(name) {
    const entry = this.data[name];
    return entry ? entry.total / entry.count : 0;
  }

  getRecentAverage(name) {
    const entry = this.data[name];
    if (!entry || entry.recent.length === 0) return 0;
    return entry.recent.reduce((sum, val) => sum + val, 0) / entry.recent.length;
  }

  report() {
    console.table(this.data, ["total", "count", "recent"]); 
  }

  renderToHTML() {
    const statsDiv = document.getElementById("performance-stats");
    if (!statsDiv) return;

    statsDiv.innerHTML = ""; // Clear previous content

    const table = document.createElement("table");
    const headerRow = table.insertRow();
    headerRow.insertCell().textContent = "Function";
    headerRow.insertCell().textContent = "Avg (ms)";
    headerRow.insertCell().textContent = "Recent Avg (ms)";

    for (const name in this.data) {
      const row = table.insertRow();
      row.insertCell().textContent = name;
      row.insertCell().textContent = this.getAverage(name).toFixed(2);
      row.insertCell().textContent = this.getRecentAverage(name).toFixed(2);
    }

    statsDiv.appendChild(table);
  }
}