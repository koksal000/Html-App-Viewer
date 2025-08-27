# **App Name**: Hermes HTML Viewer

## Core Features:

- HTML Input/Selection: Provides an interface for entering HTML code or selecting an HTML file from the device.
- HTML Execution: Executes the loaded HTML file/code within the app's environment. It will ask for permission for service workers and notification after that executes HTML in a sandbox.
- Service Worker Integration: Integrates a Service Worker to enable background tasks and notification handling even when the app is closed, subject to user permissions.
- Persistence Layer: Persists the state of the HTML execution, including localStorage and IndexedDB data. Ensures data is preserved between app sessions until the user explicitly closes the HTML instance.
- Close Button with Confirmation: Implements a semi-transparent close button overlay. Requires a double-tap to activate a confirmation modal to prevent accidental closure.
- HTML Instance Management: Adds a main menu to manage opened HTML instances. Allows users to name each instance upon initial input. Instances are listed and can be resumed from their last state.
- HTML Instance Deletion: Allows users to permanently delete HTML instances from the application, removing all associated data (IndexedDB, localStorage, etc.) after displaying a confirmation modal.

## Style Guidelines:

- Primary color: Slate blue (#708090) provides a sense of stability and reliability for a technical application.
- Background color: Light gray (#D3D3D3) ensures comfortable readability and a neutral backdrop.
- Accent color: Soft green (#90EE90) to highlight interactive elements and important actions.
- Body and headline font: 'Inter' (sans-serif) offers a clean and modern look suitable for both headlines and body text.
- Use simple, outline-style icons for menu and action buttons to maintain a clean interface.
- Maintain a clean and intuitive layout, focusing on ease of navigation and readability.
- Implement subtle transition animations for opening/closing HTML instances to provide smooth feedback.