import { listenForInstallation } from "./lib/installation";

// The browser can offer installation before React mounts the welcome screen.
listenForInstallation();
