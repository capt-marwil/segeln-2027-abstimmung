// Zentrale Konfiguration: Abstimmende, Reviere und Firebase-Zugang.

export const VOTERS = [
  { id: "thomas-s", name: "Thomas S" },
  { id: "thomas-k", name: "Thomas K" },
  { id: "ulf", name: "Ulf" },
  { id: "marco", name: "Marco" },
  { id: "lars", name: "Lars" },
  { id: "henning", name: "Henning" },
  { id: "mattek", name: "Mattek" },
  { id: "karsten", name: "Karsten" },
  { id: "marcus", name: "Marcus" },
];

export const REGIONS = [
  { id: "rhodos", name: "Rhodos", sub: "Dodekanes · Symi, Chalki, Karpathos" },
  { id: "volos", name: "Volos & Sporaden", sub: "Skiathos, Skopelos, Alonissos" },
  { id: "ionisch", name: "Ionisches Meer", sub: "Lefkas · Meganisi, Kefalonia, Ithaka" },
];

// Aus der Firebase-Konsole (Projekteinstellungen → Web-App). Leer = Demo-Modus (nur lokal).
export const FIREBASE = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: "",
};
