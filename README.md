>Website Link: https://reynold04115.github.io/To-Do-LIst/

# Nexus Kanban Board

A highly interactive, futuristic Kanban board built entirely with Vanilla JavaScript, HTML5, and CSS3. Features a cyberpunk-inspired UI, smooth drag-and-drop functionality, and architectural groundwork for a future database integration.

## ✨ Features

- **Futuristic UI:** Glassmorphism panels, neon hover states, and geometric typography.
- **Task Management:** Create, sort, and delete tasks instantly.
- **Drag & Drop Reordering:** Full implementation of the native HTML5 Drag and Drop API, including intra-column sorting.
- **State Persistence:** Automatic syncing with `localStorage`.
- **Database-Ready Architecture:** Asynchronous data-saving methods prepared for easy REST API/Backend integration.

## 🚀 Future Roadmap: Database Integration

The application is currently utilizing the browser's `localStorage` to save state. However, the `KanbanBoard` class uses `async/await` patterns in preparation for a real backend (e.g., Node.js/Express, Firebase, Supabase).

**How to upgrade to a database:**
1. Open `script.js`.
2. Locate the `saveTasks()` and `loadTasks()` methods.
3. Uncomment the `fetch()` API boilerplate provided.
4. Replace the placeholder URLs with your actual backend endpoints. 
Because the UI relies on an underlying state array (`this.tasks`), the transition from local to remote data requires zero changes to the DOM logic.

## 🧠 Architecture Highlights

- **Event Delegation:** The delete function and drag-and-drop listeners are bound to the parent `.kanban-board` rather than individual tasks. This drastically reduces memory footprint and prevents event listener memory leaks when tasks are deleted or created.
- **State Synchronization:** Moving a task in the DOM automatically fires `syncArrayWithDOM()`, re-mapping the physical HTML order back to the JavaScript array before pushing it to storage.

## 🛠️ Getting Started

No build tools required.
1. Clone the repository.
2. Open `index.html` in any modern web browser.
