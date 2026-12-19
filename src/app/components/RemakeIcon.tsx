import type { ReactNode } from "react";
const shapes: Record<string, ReactNode> = {
  coffee: <path d="M5 7h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 8h2a3 3 0 0 1 0 6h-2M3 22h16M8 2v2m4-2v2" />,
  floor: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  order: <path d="M7 3h10v3H7zM6 4H4v18h16V4h-3M8 11h8M8 15h8M8 19h5" />,
  users: <><circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a4 4 0 0 1 0 8m3 9v-3a6 6 0 0 0-2-5"/></>,
  chart: <path d="M3 3v18h18M7 17v-5m5 5V7m5 10V4"/>,
  settings: <><circle cx="12" cy="12" r="4"/><path d="m8 3-1 3-3 1v4l2 1-2 2 1 4 3 1 1 2h5l1-2 3-1 2-4-2-2 2-2V6l-3-1-2-3z"/></>,
  lock: <><rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V6a5 5 0 0 1 10 0v4"/></>,
  refresh: <path d="M20 7V2m0 5h-5M4 17v5m0-5h5M20 7a9 9 0 0 0-15-2M4 17a9 9 0 0 0 15 2"/>,
  store: <><path d="M3 9h18l-2-6H5zM5 10v11h14V10M9 21v-7h6v7"/><path d="M3 9v2a3 3 0 0 0 5 2 3 3 0 0 0 4 0 3 3 0 0 0 4 0 3 3 0 0 0 5-2V9"/></>,
  // The shapes below are copied from lucide-react 0.468 (ISC licence):
  // shopping-bag, receipt-text, book-open, pencil-ruler, credit-card, search-check.
  bag: <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/>,
  receipt: <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM14 8H8M16 12H8M13 16H8"/>,
  menu: <path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>,
  layoutEdit: <path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13m1-7 2-2m8 12 2-2m-3-3 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17m10.174-10.188a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4"/>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></>,
  lookup: <><circle cx="11" cy="11" r="8"/><path d="m8 11 2 2 4-4M21 21l-4.3-4.3"/></>,
};
export type RemakeIconName = keyof typeof shapes;
export function RemakeIcon({ name }: { name: RemakeIconName }) {
  return <svg className="b01-icon" viewBox="0 0 24 24" aria-hidden="true">{shapes[name]}</svg>;
}
