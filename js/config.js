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

// Firebase-Web-Config (öffentlich, kein Geheimnis – Schutz über firestore.rules). Leer = Demo-Modus.
export const FIREBASE = {
  apiKey: "AIzaSyCH5NrWfW-7eL63f_Nd6zptGssloTtr68c",
  authDomain: "segeln-2027.firebaseapp.com",
  projectId: "segeln-2027",
  appId: "1:569775670188:web:8da7e0e007e2bc768f3009",
};
