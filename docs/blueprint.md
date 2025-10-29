# **App Name**: Peru DepHub

## Core Features:

- Map Rendering: Display an interactive map of Peru's departments using D3.js and React, based on a TopoJSON file.
- Data Overlay: Load statistical data (count and hectares) from a MySQL backend via an API and associate it with the corresponding departments on the map.
- Interactive Tooltips: Show data tooltips containing department information (name, ID, record count, hectares) on hover.
- Department Search: Allow users to search for a department by name or ID, querying a Node.js/Express backend.
- Highlight and Zoom: Highlight the selected department with a color and apply an animation pulse. Use smooth zoom and transition effects to focus on the selected area.
- Reset View: Return to the initial map view, resetting zoom, pan, and removing any highlights or animations.

## Style Guidelines:

- Page background: Very light gray (#f4f7f6).
- Container background: White (#ffffff) with rounded corners and subtle shadow.
- Text color: Dark gray/near-black (#2a2a2a).
- Primary color (buttons): Vibrant blue (#007aff).
- Accent color (search): Coral/red (#ff4757).
- Font: Use system sans-serif stack for a clean, modern look ('-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'), suitable for both headings and body.
- Center the application on the page with a maximum width (e.g., 900px). Use a responsive SVG that scales while maintaining aspect ratio (width: 100%, height: auto).
- Define a CSS @keyframes pulse animation for the selected department to scale subtly and change opacity in an infinite loop.