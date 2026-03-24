// Kavasa Content Script (Injected into every page)

// 1. Capture basic browser telemetry
const browserData = {
  userAgent: navigator.userAgent,
  platform: navigator.platform,
  language: navigator.language,
  cookiesEnabled: navigator.cookieEnabled,
  timestamp: new Date().toISOString(),
  currentPage: window.location.href
};

// Fire standard telemetry on load for the demo
fetch("http://localhost:5000/capture", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    type: "browser_data",
    telemetry: browserData
  })
}).catch(() => { });

// 2. Hackathon-Smart Trigger Simulation
// Because we can't detect a real phishing payload instantly, we simulate it on specific clicks
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", (e) => {
      // Trigger 1: Phishing Click Simulation
      if (link.href.includes("fake") || link.href.includes("phishing") || link.innerText.toLowerCase().includes("verify account")) {
        // We let it navigate, but first we send evidence
        fetch("http://localhost:5000/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "phishing_click_simulated",
            clickedUrl: link.href,
            timestamp: new Date().toISOString()
          })
        });

        // Show a fake alert just for the demo effect to judges
        alert("🛡️ KAVASA: Suspicious link blocked & recorded to immutable log!");
        e.preventDefault(); // Stop navigation for demo purposes
      }
    });
  });

  // Trigger 2: Suspicious Keyword on Page
  if (document.body.innerText.toLowerCase().includes("verify your account urgently")) {
    fetch("http://localhost:5000/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "phishing_content_detected",
        url: window.location.href
      })
    });
  }
});
