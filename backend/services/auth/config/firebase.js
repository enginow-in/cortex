import { initializeApp, cert, getApps } from "firebase-admin/app";

import serviceAccount from "../serviceAccount.json" with { type: "json" };

const apps = getApps();

export const app = apps.length > 0
  ? apps[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });