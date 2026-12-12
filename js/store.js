// Speicher für Stimmen: Firestore (live, geteilt) oder Demo-Modus (localStorage).
// Eine Stimme = Dokument votes/{voterId} -> { voter, boat, ts }. Die Firestore-Regeln
// erlauben nur "create", d. h. jede Person kann genau einmal abstimmen.
import { FIREBASE } from "./config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
export const isLive = Boolean(FIREBASE.apiKey && FIREBASE.projectId);

export async function connect(onVotes, onError) {
  return isLive ? connectFirestore(onVotes, onError) : connectDemo(onVotes);
}

async function connectFirestore(onVotes, onError) {
  const { initializeApp } = await import(SDK + "firebase-app.js");
  const fs = await import(SDK + "firebase-firestore.js");
  const db = fs.getFirestore(initializeApp(FIREBASE));
  const col = fs.collection(db, "votes");
  fs.onSnapshot(
    col,
    (snap) => onVotes(snap.docs.map((d) => ({ voter: d.id, boat: d.data().boat }))),
    onError
  );
  return {
    async vote(voterId, boatId) {
      const ref = fs.doc(db, "votes", voterId);
      await fs.runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error("already-voted");
        tx.set(ref, { voter: voterId, boat: boatId, ts: fs.serverTimestamp() });
      });
    },
  };
}

function connectDemo(onVotes) {
  const KEY = "segeln2027-demo-votes";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  };
  queueMicrotask(() => onVotes(read()));
  return {
    async vote(voterId, boatId) {
      const votes = read();
      if (votes.some((v) => v.voter === voterId)) throw new Error("already-voted");
      votes.push({ voter: voterId, boat: boatId });
      try { localStorage.setItem(KEY, JSON.stringify(votes)); } catch {}
      onVotes(votes);
    },
  };
}
