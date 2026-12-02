async function sendEmergencyBrowserNotification(req) {
  const title = `🚨 Emergency ${req.group || "Blood"} Needed (${req.bags || 1} Bag)`;
  const dateTimeStr = formatEmergencyDateTime(req);
  const body = `Patient: ${req.patient || "Patient"} at ${req.location || "Jhenaidah"} (${dateTimeStr}). Call: ${req.phone || ""}`;

  showToast(title);

  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") {
    showToast("Tap Alerts to allow browser notifications.");
    return;
  }

  try {
    if ("serviceWorker" in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(() => resolve(null), 1500))
      ]);
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, {
          body,
          tag: `em-${req.id || Date.now()}`,
          data: { emergencyId: req.id }
        });
        return;
      }
    }

    const n = new Notification(title, {
      body,
      tag: `em-${req.id || Date.now()}`
    });
    n.onclick = () => {
      window.focus();
      const idx = emergencyRequests.findIndex((e) => e.id === req.id);
      if (idx !== -1) emergencyIndex = idx;
      showEmergencyDetailsModal();
      n.close();
    };
  } catch (err) {
    console.error("Notification failed:", err);
    showToast("Browser blocked the alert popup.");
  }
}
