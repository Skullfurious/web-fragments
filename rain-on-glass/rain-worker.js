/** Generates the sheets away from the page's main thread. */
import { generateSheets } from "./rain-core.js";

self.onmessage = ({ data: { id, settings } }) => {
  const sheets = generateSheets(settings);
  self.postMessage({ id, sheets }, Object.values(sheets).map((sheet) => sheet.data.buffer));
};
