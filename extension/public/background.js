// Kavasa Background Service Worker
chrome.webNavigation.onCompleted.addListener((details) => {
  // Ignore internal extension urls or devtools
  if (details.url.startsWith("chrome-extension://") || details.url.startsWith("devtools://")) return;

  const urlString = details.url;
  
  // Advanced Detection Heuristic
  let isSuspicious = false;
  try {
      const urlObj = new URL(urlString);
      const hostname = urlObj.hostname;
      
      const hasPhishingKw = urlString.includes("login") || urlString.includes("verify") || urlString.includes("secure") || urlString.includes("account");
      const isIpAddress = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(hostname);
      const isUncommonTLD = !hostname.match(/\.(com|org|net|edu|gov|co|io|uk|in|au)$/i) && hostname.includes(".");
      const isSuspiciousFile = urlString.match(/\.(exe|zip|msi|dmg|apk|tar|gz|rar|sh|bat)$/i);

      isSuspicious = hasPhishingKw || isIpAddress || isUncommonTLD || isSuspiciousFile;
  } catch(e) {}

  // 1. Send Evidence to Backend (Digital CCTV - logs EVERYTHING)
  fetch("http://localhost:5000/capture", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: isSuspicious ? "suspicious_visit" : "page_visit",
      url: urlString,
      timestamp: new Date().toISOString()
    })
  }).catch(err => console.error("Kavasa Server Unreachable", err));
  
  // 2. Trigger Native User Warning ONLY for suspicious pages
  if (isSuspicious) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', 
      title: '⚠️ KAVASA Security Warning',
      message: 'Suspicious or Unauthorized Link Detected. Immutable log secured.',
      priority: 2
    });
  }
});

// 3. Monitor ALL Downloads
chrome.downloads.onCreated.addListener((downloadItem) => {
    fetch("http://localhost:5000/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "suspicious_download",
        url: downloadItem.url || downloadItem.finalUrl,
        filename: downloadItem.filename,
        mimeType: downloadItem.mime,
        timestamp: new Date().toISOString()
      })
    }).catch(() => {});

    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', 
      title: '⚠️ KAVASA Alert: Download Intercepted',
      message: `A file download was initiated. Evidence secured.`,
      priority: 2
    });
});
