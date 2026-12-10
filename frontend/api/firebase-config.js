const firebaseEnvironment = {
  apiKey: "FIREBASE_API_KEY",
  authDomain: "FIREBASE_AUTH_DOMAIN",
  projectId: "FIREBASE_PROJECT_ID",
  storageBucket: "FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "FIREBASE_MESSAGING_SENDER_ID",
  appId: "FIREBASE_APP_ID",
};

module.exports = function firebaseConfig(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const config = Object.fromEntries(
    Object.entries(firebaseEnvironment).map(([field, environmentKey]) => [
      field,
      process.env[environmentKey] || "",
    ]),
  );

  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    configured: Object.values(config).every(Boolean),
    ...config,
  });
};
